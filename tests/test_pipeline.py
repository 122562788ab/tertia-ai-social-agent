"""Unit tests for Tertia Muse pluggable router, deterministic analytics, and confirmation audit."""

from __future__ import annotations

import csv
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from agent.analyze_listening import compute_deterministic_stats
from agent.confirm_audit import (
    check_engagement_skew,
    export_human_audit_sample,
    lint_brand_guardrails,
    score_human_audit_csv,
    verify_evidence_grounding,
)
from agent.fetch_social import SocialPost, anonymize_handle, deduplicate_and_filter
from agent.llm_router import ModelConfig, extract_json_payload


class TestTertiaMusePipeline(unittest.TestCase):
    def test_pluggable_per_stage_model_routing(self) -> None:
        env = {
            "ANALYST_PROVIDER": "gemini",
            "ANALYST_MODEL": "gemini-4-hydrogen",
            "CREATIVE_PROVIDER": "openai",
            "CREATIVE_MODEL": "gpt-flagship",
        }
        with mock.patch.dict(os.environ, env, clear=False):
            a_cfg = ModelConfig.for_stage("ANALYST")
            c_cfg = ModelConfig.for_stage("CREATIVE")
        self.assertEqual((a_cfg.provider, a_cfg.model), ("gemini", "gemini-4-hydrogen"))
        self.assertEqual((c_cfg.provider, c_cfg.model), ("openai", "gpt-flagship"))

    def test_extract_json_with_fences(self) -> None:
        raw = '```json\n{"results": [{"post_id": "p1"}]}\n```'
        parsed = extract_json_payload(raw)
        self.assertEqual(parsed["results"][0]["post_id"], "p1")

    def test_anonymize_and_deduplicate(self) -> None:
        h1 = anonymize_handle("bsky", "alice.bsky.social")
        h2 = anonymize_handle("bsky", "alice.bsky.social")
        self.assertEqual(h1, h2)
        self.assertNotIn("alice", h1)

        posts = [
            SocialPost("p1", "bluesky", "q", h1, "2026-12-24", "Stop serving fake meat steak at fine dining spots!", 10, 2, 1, 13, ""),
            SocialPost("p2", "bluesky", "q", h1, "2026-12-24", "Stop serving fake meat steak at fine dining spots!", 5, 0, 0, 5, ""),
            SocialPost("p3", "bluesky", "q", h1, "2026-12-24", "Too short", 100, 0, 0, 100, ""),
        ]
        deduped = deduplicate_and_filter(posts, min_length=25, max_posts=10)
        self.assertEqual(len(deduped), 1)
        self.assertEqual(deduped[0].post_id, "p1")

    def test_evidence_grounding_catches_hallucination(self) -> None:
        records = [
            {"post_id": "p1", "text": "The charred maitake mushroom was incredible.", "evidence_quote": "charred maitake mushroom was incredible"},
            {"post_id": "p2", "text": "Cold salad for $180 felt disappointing.", "evidence_quote": "invented quote not present anywhere"},
        ]
        res = verify_evidence_grounding(records)
        self.assertEqual(res["quotes_checked"], 2)
        self.assertEqual(res["quotes_grounded_verbatim"], 1)
        self.assertEqual(res["hallucination_rate_pct"], 50.0)
        self.assertFalse(res["passed"])

    def test_engagement_skew_and_deterministic_stats(self) -> None:
        records = [
            {"post_id": "p1", "source": "bluesky", "author_anon": "a1", "sentiment": "negative", "pain_point_tag": "FAKE_MEAT_FATIGUE", "is_sarcasm": False, "evidence_quote": "fake meat", "engagement_total": 4},
            {"post_id": "p2", "source": "bluesky", "author_anon": "a2", "sentiment": "negative", "pain_point_tag": "FAKE_MEAT_FATIGUE", "is_sarcasm": True, "evidence_quote": "fake chicken", "engagement_total": 6},
            {"post_id": "p3", "source": "youtube", "author_anon": "a3", "sentiment": "negative", "pain_point_tag": "DATE_NIGHT_DOUBT", "is_sarcasm": False, "evidence_quote": "date night", "engagement_total": 500},
            {"post_id": "p4", "source": "food_rss", "author_anon": "a4", "sentiment": "neutral", "pain_point_tag": "OTHER_IRRELEVANT", "is_sarcasm": False, "evidence_quote": "", "engagement_total": 0},
        ]
        stats = compute_deterministic_stats(records)
        self.assertEqual(stats["relevant_posts"], 3)
        self.assertEqual(stats["irrelevant_filtered"], 1)
        self.assertEqual(stats["top_pain_points"][0], "FAKE_MEAT_FATIGUE")
        self.assertEqual(stats["engagement_summary"]["median"], 6)
        self.assertGreater(stats["engagement_summary"]["mean"], 100)

        skew = check_engagement_skew(records)
        self.assertTrue(skew["skew_detected"])
        self.assertEqual(skew["outlier_count"], 1)

    def test_brand_guardrail_firewall(self) -> None:
        banned = ["vegan", "#vegan", "fake meat", "guilt-free"]
        dirty = {
            "channels": {
                "ig_reels": {
                    "caption": "Try our delicious vegan steak with zero fake meat!",
                    "hashtags": ["#TheThirdTaste", "#vegan"],
                }
            }
        }
        lint_dirty = lint_brand_guardrails(dirty, banned)
        self.assertFalse(lint_dirty["passed"])
        self.assertGreaterEqual(lint_dirty["violation_count"], 3)

        clean = {
            "channels": {
                "ig_reels": {
                    "caption": "72-hour aged wild maitake roasted over white charcoal with black truffle glaze.",
                    "hashtags": ["#TheThirdTaste", "#DineInAPainting"],
                }
            }
        }
        lint_clean = lint_brand_guardrails(clean, banned)
        self.assertTrue(lint_clean["passed"])
        self.assertEqual(lint_clean["violation_count"], 0)

    def test_human_audit_export_and_scoring(self) -> None:
        v1 = [{"post_id": "p1", "source": "bluesky", "text": "Sure love fake chicken", "engagement_total": 5, "sentiment": "positive", "pain_point_tag": "FAKE_MEAT_FATIGUE", "is_sarcasm": False, "evidence_quote": "fake chicken"}]
        v2 = [{"post_id": "p1", "source": "bluesky", "text": "Sure love fake chicken", "engagement_total": 5, "sentiment": "negative", "pain_point_tag": "FAKE_MEAT_FATIGUE", "is_sarcasm": True, "evidence_quote": "fake chicken"}]
        with tempfile.TemporaryDirectory() as td:
            csv_path = Path(td) / "audit.csv"
            export_human_audit_sample(v2, output_csv=csv_path, v1_records=v1, sample_size=10)
            # Fill human truth
            with csv_path.open("r", encoding="utf-8") as fh:
                rows = list(csv.DictReader(fh))
            rows[0]["human_sentiment"] = "negative"
            rows[0]["human_tag"] = "FAKE_MEAT_FATIGUE"
            rows[0]["human_is_sarcasm"] = "true"
            rows[0]["audit_notes"] = "Classic sarcasm missed by v1"
            with csv_path.open("w", newline="", encoding="utf-8") as fh:
                w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
                w.writeheader()
                w.writerows(rows)

            scored = score_human_audit_csv(csv_path)
            self.assertEqual(scored["status"], "confirmed")
            self.assertEqual(scored["v1_baseline"]["sentiment_accuracy_pct"], 0.0)
            self.assertEqual(scored["v2_refined"]["sentiment_accuracy_pct"], 100.0)
            self.assertEqual(scored["v2_refined"]["sarcasm_recall_pct"], 100.0)

    def test_corpus_store_idempotent_checkpoint_and_timeseries(self) -> None:
        from agent.analyze_listening import compute_time_series
        from agent.corpus_store import CorpusStore

        with tempfile.TemporaryDirectory() as td:
            store = CorpusStore(Path(td))
            raw = [
                {
                    "post_id": "hn_101",
                    "source": "hn_algolia",
                    "query_or_channel": "fake meat",
                    "author_anon": "hn_a1",
                    "created_at": "2026-12-20T10:00:00Z",
                    "text": "Stop serving rubbery fake meat at fine dining restaurants.",
                    "likes": 8,
                    "replies": 2,
                    "reposts": 0,
                    "engagement_total": 10,
                    "permalink": "",
                },
                {
                    "post_id": "hn_102",
                    "source": "hn_algolia",
                    "query_or_channel": "fake meat",
                    "author_anon": "hn_a2",
                    "created_at": "2026-12-20T12:00:00Z",
                    "text": "Stop serving rubbery fake meat at fine dining restaurants.",  # duplicate text hash
                    "likes": 1,
                    "replies": 0,
                    "reposts": 0,
                    "engagement_total": 1,
                    "permalink": "",
                },
            ]
            added, skipped, _ = store.upsert_raw_posts(raw, ingest_mode="30d_window")
            self.assertEqual((added, skipped), (1, 1))
            self.assertEqual(len(store.get_pending()), 1)

            updated = store.save_analysis_batch(
                [
                    {
                        "post_id": "hn_101",
                        "sentiment": "negative",
                        "pain_point_tag": "FAKE_MEAT_FATIGUE",
                        "is_sarcasm": False,
                        "evidence_quote": "rubbery fake meat at fine dining restaurants",
                        "confidence": 0.95,
                    }
                ],
                prompt_version="v2.1",
                provider_used="gemini",
                model_used="gemini-3.6-flash",
            )
            self.assertEqual(updated, 1)
            self.assertEqual(len(store.get_pending()), 0)
            analyzed = store.get_analyzed()
            self.assertEqual(len(analyzed), 1)
            self.assertTrue(analyzed[0]["evidence_grounded"])

            ts = compute_time_series(analyzed)
            self.assertEqual(len(ts), 1)
            self.assertEqual(ts[0]["date"], "2026-12-20")
            self.assertEqual(ts[0]["fake_meat"], 1)

    def test_export_pending_and_import_external_tags(self) -> None:
        import json
        from agent.corpus_store import CorpusStore
        from agent.run_pipeline import export_pending_posts, import_external_tags

        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            store = CorpusStore(td_path / "archive")
            store.upsert_raw_posts(
                [
                    {
                        "post_id": "lemmy_999",
                        "source": "lemmy",
                        "query_or_channel": "food",
                        "author_anon": "l_01",
                        "created_at": "2026-12-26T00:10:00Z",
                        "text": "Paying $190 for bland lettuce and fake chicken feels like a rip-off on date night.",
                        "likes": 12,
                        "replies": 3,
                        "reposts": 0,
                        "engagement_total": 15,
                        "permalink": "",
                    }
                ],
                ingest_mode="daily_incremental",
            )
            pending_file = td_path / "pending.json"
            exported = export_pending_posts(store, pending_file, source_telemetry=[{"source": "lemmy", "status": "ok"}])
            self.assertEqual(exported["pending_count"], 1)
            self.assertEqual(exported["posts"][0]["post_id"], "lemmy_999")

            tags_file = td_path / "tags.json"
            tags_file.write_text(
                json.dumps(
                    {
                        "results": [
                            {
                                "post_id": "lemmy_999",
                                "sentiment": "NEGATIVE",
                                "pain_point_tag": "PRICE_VALUE_CONCERN",
                                "topic_tags": ["PRICE_VALUE", "MOCK_MEAT", "DATE_SOCIAL_FIT", "BLAND_FLAVOR", "INVALID_TAG"],
                                "is_sarcasm": False,
                                "evidence_quote": "Paying $190 for bland lettuce and fake chicken",
                                "confidence": 0.96,
                            }
                        ]
                    }
                ),
                encoding="utf-8",
            )
            updated, telemetry = import_external_tags(store, tags_file)
            self.assertEqual(updated, 1)
            self.assertEqual(telemetry["provider"], "antigravity")
            self.assertEqual(len(store.get_pending()), 0)
            rec = store.get_analyzed()[0]
            self.assertEqual(rec["sentiment"], "negative")
            self.assertEqual(rec["topic_tags"], ["PRICE_VALUE", "MOCK_MEAT", "DATE_SOCIAL_FIT"])
            self.assertTrue(rec["evidence_grounded"])
            self.assertEqual(rec["analyzed_by_provider"], "antigravity")


if __name__ == "__main__":
    unittest.main()
