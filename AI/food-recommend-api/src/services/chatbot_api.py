import os
import httpx
import random
from dotenv import load_dotenv

load_dotenv()


class ChatbotService:
    def __init__(self):
        self.PAGE_SIZE = 3
        self.conversations = {}

    # =====================================================
    # UTIL – MESSAGE CLASSIFY
    # =====================================================
    def is_reaction_message(self, message: str):
        msg = message.lower()
        return any(k in msg for k in [
            "ngon", "ngon á", "nghe ngon", "hay", "hay á",
            "tuyệt", "ổn", "wow"
        ])

    def is_continue_message(self, message: str):
        msg = message.lower()
        return any(k in msg for k in [
            "tiếp tục", "món khác", "xem thêm",
            "món nữa", "món tiếp", "khác nữa"
        ])

    def is_yes_message(self, message: str):
        return message.lower().strip() in [
            "có", "có nhé", "ok", "được", "ừ", "ừm"
        ]

    def is_general_cooking_question(self, message: str):
        msg = message.lower()
        return any(k in msg for k in [
            "học gì", "học nấu", "nấu ăn giỏi",
            "bắt đầu nấu", "cách học",
            "nên học", "tự học nấu"
        ])

    def detect_intent_simple(self, message: str):
        msg = message.lower()

        if msg in ["chào", "chào bạn", "hello", "hi"]:
            return "greeting"

        if any(k in msg for k in ["tôi có", "gồm", "nguyên liệu", "có "]):
            return "ask_by_ingredients"

        if any(k in msg for k in ["món", "cách nấu", "nấu "]):
            return "ask_dish"

        return "others"

    # =====================================================
    # RECOMMEND API
    # =====================================================
    async def call_recommend_api(self, message: str):
        url = "http://localhost:8001/recommend"
        payload = {
            "query": message,
            "top_k": 12,
            "alpha": 0.5
        }

        async with httpx.AsyncClient() as client:
            res = await client.post(url, json=payload, timeout=20)

        if res.status_code != 200:
            return []

        return res.json().get("results", [])

    # =====================================================
    # MAIN CHAT
    # =====================================================
    async def chat(self, message: str, conversation_id: str):

        if not conversation_id or conversation_id == "string":
            conversation_id = "cv_" + os.urandom(6).hex()

        # ===== INIT STATE =====
        state = self.conversations.get(conversation_id, {
            "history": [],
            "last_dishes": [],
            "dish_index": 0,
            "pending_action": None
        })

        history = state["history"]
        history.append({"role": "user", "content": message})

        # =================================================
        # 1️⃣ REACTION
        # =================================================
        if self.is_reaction_message(message):
            bot_answer = random.choice([
                "Nghe là thấy hấp dẫn ha 😄 Bạn muốn xem thêm món khác không?",
                "Ngon đúng không 😋 Muốn xem tiếp món khác không?",
                "Hợp gu rồi đó! Mình gợi ý thêm nha?"
            ])

            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": []
            }

        # =================================================
        # 2️⃣ CONTINUE / NEXT PAGE
        # =================================================
        if self.is_continue_message(message):
            start = state["dish_index"] + self.PAGE_SIZE
            dishes = state["last_dishes"]

            if start >= len(dishes):
                bot_answer = (
                    "Mình đã giới thiệu hết các món rồi 😊\n"
                    "Bạn muốn **đổi nguyên liệu** hay **tìm món khác** không?"
                )
                show_dishes = []
            else:
                state["dish_index"] = start
                dish = dishes[start]
                state["pending_action"] = "ask_recipe"

                bot_answer = (
                    f"Món tiếp theo bạn có thể thử là **{dish['ten_mon']}** 🍽️\n"
                    f"Nguyên liệu chính: {dish['ingredients']}\n"
                    "Bạn muốn mình hướng dẫn cách nấu không?"
                )

                show_dishes = dishes[start:start + self.PAGE_SIZE]

            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": show_dishes
            }

        # =================================================
        # 3️⃣ YES → SHOW RECIPE
        # =================================================
        if self.is_yes_message(message) and state["pending_action"] == "ask_recipe":
            idx = state["dish_index"]
            dishes = state["last_dishes"]

            if 0 <= idx < len(dishes):
                dish = dishes[idx]
                bot_answer = (
                    f"🍳 **{dish['ten_mon']}**\n"
                    f"⏱️ {dish['mo_ta']}\n"
                    f"🔗 Xem công thức chi tiết:\n{dish['link']}\n\n"
                    "Bạn muốn xem **món khác** hay **đổi nguyên liệu** không?"
                )
            else:
                bot_answer = "Bạn muốn tìm món theo nguyên liệu hay theo tên món?"

            state["pending_action"] = None
            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": []
            }

        # =================================================
        # 4️⃣ GENERAL COOKING (KHÔNG TÌM MÓN)
        # =================================================
        if self.is_general_cooking_question(message):
            bot_answer = (
                "Mình chuyên hỗ trợ **đề xuất món ăn và công thức nấu** 🍳\n"
                "Bạn có thể hỏi mình theo các cách sau:\n"
                "• **tôi có gà và sả**\n"
                "• **món gà dễ nấu**\n"
                "• **cách nấu gà kho** 😊"
            )

            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": []
            }

        # =================================================
        # 5️⃣ INTENT CHÍNH
        # =================================================
        intent = self.detect_intent_simple(message)

        # ---- GREETING ----
        if intent == "greeting":
            greeted = any(
                msg["role"] == "assistant" and "chào" in msg["content"].lower()
                for msg in history
            )

            if greeted:
                bot_answer = "Chào lại bạn nè! Hôm nay bạn muốn nấu món gì?"
            else:
                bot_answer = (
                    "Chào bạn! Mình là YummiBot 😊\n"
                    "Bạn muốn tìm món theo **nguyên liệu** hay **tên món**?"
                )

            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": []
            }

        # ---- ASK DISH / INGREDIENT ----
        if intent in ["ask_dish", "ask_by_ingredients"]:
            dishes = await self.call_recommend_api(message)

            if not dishes:
                bot_answer = (
                    "Mình chưa tìm được món phù hợp 😢\n"
                    "Bạn mô tả **nguyên liệu cụ thể hơn** nha."
                )
                show_dishes = []
            else:
                state["last_dishes"] = dishes
                state["dish_index"] = 0
                state["pending_action"] = "ask_recipe"

                dish = dishes[0]
                bot_answer = (
                    f"Món bạn có thể thử là **{dish['ten_mon']}** 🍽️\n"
                    f"Nguyên liệu chính: {dish['ingredients']}\n"
                    "Bạn muốn mình hướng dẫn cách nấu không?"
                )

                show_dishes = dishes[:self.PAGE_SIZE]

            history.append({"role": "assistant", "content": bot_answer})
            self.conversations[conversation_id] = state

            return {
                "response": bot_answer,
                "conversation_id": conversation_id,
                "dishes": show_dishes
            }

        # =================================================
        # 6️⃣ FALLBACK CUỐI
        # =================================================
        bot_answer = (
            "Mình chưa hiểu ý bạn lắm 🤔\n"
            "Mình được tạo ra để giúp bạn **đề xuất món ăn và công thức nấu**.\n"
            "Bạn có thể hỏi:\n"
            "• **nguyên liệu**\n"
            "• **món ăn**\n"
            "• **món với gà và sả,...**"
        )

        history.append({"role": "assistant", "content": bot_answer})
        self.conversations[conversation_id] = state

        return {
            "response": bot_answer,
            "conversation_id": conversation_id,
            "dishes": []
        }
