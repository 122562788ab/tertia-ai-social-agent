import unittest
from unittest.mock import patch

from agent.media_studio import (
    VERIFIED_PAID_CATALOG,
    build_photorealistic_prompt,
    generate_editorial_photo,
    generate_video_clip,
    synthesize_steered_strategy,
)


class TestMediaStudio(unittest.TestCase):
    def test_photorealistic_prompt_enforces_anti_ai_guardrails(self):
        prompt = build_photorealistic_prompt(
            "Warm truffle glaze pouring slowly over roasted mushroom.",
            dish_hint="Charcoal-Roasted Maitake",
            channel="red_xiaohongshu",
        )
        self.assertIn("Leica SL2-S", prompt)
        self.assertIn("Kodak Portra 400", prompt)
        self.assertIn("Zero artificial plastic sheen", prompt)
        self.assertIn("Charcoal-Roasted Maitake", prompt)

    def test_paid_catalog_contains_verified_models(self):
        text_ids = [m["id"] for m in VERIFIED_PAID_CATALOG["text"]]
        image_ids = [m["id"] for m in VERIFIED_PAID_CATALOG["image"]]
        video_ids = [m["id"] for m in VERIFIED_PAID_CATALOG["video"]]
        self.assertIn("gemini-4-carbon", text_ids)
        self.assertIn("gemini-nano-banana-3", image_ids)
        self.assertIn("gemini-omni-1.2-flash", video_ids)
        self.assertIn("muse-video-2.0", video_ids)

    @patch("agent.media_studio._http_json")
    def test_generate_editorial_photo_parses_interactions_step(self, mock_http):
        mock_http.return_value = {
            "id": "v1_test_img",
            "status": "completed",
            "steps": [
                {"type": "model_output", "content": [{"type": "image", "mime_type": "image/jpeg", "data": "QUJD"}]}
            ],
        }
        res = generate_editorial_photo(prompt="test dish", api_key="test-key")
        self.assertEqual(res["interaction_id"], "v1_test_img")
        self.assertEqual(res["data_uri"], "data:image/jpeg;base64,QUJD")

    @patch("agent.media_studio._http_json")
    def test_generate_video_clip_supports_omni_and_meta_muse(self, mock_http):
        mock_http.return_value = {
            "id": "v1_vid_omni",
            "status": "completed",
            "steps": [
                {"type": "model_output", "content": [{"type": "video", "mime_type": "video/mp4", "data": "TVA0"}]}
            ],
        }
        omni = generate_video_clip(
            provider="gemini_omni",
            prompt="truffle pour",
            duration_seconds=6,
            api_key="test-key",
        )
        self.assertEqual(omni["status"], "completed")
        self.assertEqual(omni["video_data_uri"], "data:video/mp4;base64,TVA0")

        mock_http.return_value = {"id": "muse_job_42", "status": "processing"}
        muse = generate_video_clip(
            provider="meta_muse",
            prompt="truffle pour",
            duration_seconds=10,
            skill_preset="tvc_product_hero",
            api_key="meta-key",
            gateway_base_url="https://api.meta.ai",
        )
        self.assertEqual(muse["provider"], "meta_muse")
        self.assertEqual(muse["task_id"], "muse_job_42")
        self.assertEqual(muse["poll_endpoint"], "https://api.meta.ai/v1/videos/muse_job_42")

    @patch("agent.media_studio._http_json")
    def test_steered_strategy_firewall_self_repair(self, mock_http):
        bad_json = '{"theme":"Best vegan dinner","rationale":"ok","featured_dish":"Maitake","channels":{}}'
        good_json = '{"theme":"The Third Taste Dinner","rationale":"Warm culinary craft","featured_dish":"Maitake","channels":{}}'
        mock_http.side_effect = [
            {"candidates": [{"content": {"parts": [{"text": bad_json}]}}]},
            {"candidates": [{"content": {"parts": [{"text": good_json}]}}]},
        ]
        res = synthesize_steered_strategy(
            selected_tags=["BLAND_FLAVOR"],
            top_quotes=[],
            user_prompt="Keep warm",
            language="en",
            api_key="test-key",
        )
        self.assertTrue(res["firewall"]["passed"])
        self.assertEqual(res["strategy"]["theme"], "The Third Taste Dinner")
        self.assertEqual(mock_http.call_count, 2)


if __name__ == "__main__":
    unittest.main()
