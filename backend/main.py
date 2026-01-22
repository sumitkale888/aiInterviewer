import os
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from typing import List, Optional
from dotenv import load_dotenv


# --- CONFIG ---
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("❌ GEMINI_API_KEY not found in .env file")

genai.configure(api_key=GEMINI_API_KEY)


# --- MODEL SELECTION & DEBUGGING ---

try:
    # Get all available models
    available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
    print(f"✅ Available Models: {available_models}")
    
    # Priority List:
    if 'models/gemini-2.5-flash' in available_models:
        model = genai.GenerativeModel('gemini-2.5-flash')
        print("🚀 Using Model: gemini-2.5-flash (Latest & Fastest!)")
    elif 'models/gemini-2.0-flash' in available_models:
        model = genai.GenerativeModel('gemini-2.0-flash')
        print("🚀 Using Model: gemini-2.0-flash")
    elif 'models/gemini-1.5-flash' in available_models:
        model = genai.GenerativeModel('gemini-1.5-flash')
        print("🚀 Using Model: gemini-1.5-flash")
    else:
    
        model = genai.GenerativeModel('gemini-pro')
        print("⚠️ Specific flash model not found, using generic: gemini-pro")

except Exception as e:
    print(f"⚠️ Model Check Failed: {e}")
    model = genai.GenerativeModel('gemini-pro')

app = FastAPI()

# --- CORS SETUP ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DATA MODELS ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    role: str       # React / FastAPI / Python
    level: str      # Beginner / Intermediate
    message: str
    history: List[ChatMessage]

# --- AI LOGIC ---
def generate_interview_response(role, level, user_message, history):
    # 1. Count how many questions the AI has already asked
    ai_question_count = len([msg for msg in history if msg.role == 'ai'])
    
    # 2. Define the Limit
    MAX_QUESTIONS = 6
    
    # 3. Construct Context
    context_str = "\n".join([f"{msg.role}: {msg.content}" for msg in history[-10:]]) # Keep more context now

    if ai_question_count >= MAX_QUESTIONS:
        prompt = f"""
        You are an expert technical interviewer. The interview for the {role} position ({level}) is now COMPLETE.
        
        The candidate has answered {MAX_QUESTIONS} questions. 
        Analyze the ENTIRE conversation history provided above.
        
        YOUR TASK:
        Do NOT ask any more questions.
        Provide a detailed "Final Report Card" in Markdown format.
        
        Structure it exactly like this:
        # 🏁 Final Interview Results
        ## 📊 Score: [Score]/100
        ## ✅ Strong Areas
        * [Point 1]
        * [Point 2]
        ## ⚠️ Areas for Improvement
        * [Point 1]
        * [Point 2]
        ## 👨‍💻 Hiring Verdict
        * [Hire / Strong Hire / No Hire]
        * Brief justification.
        """
    
  
    else:
        prompt = f"""
        You are an expert technical interviewer for a {role} position ({level}).
        Question {ai_question_count + 1} of {MAX_QUESTIONS}.
        
        Current Context:
        {context_str}
        
        User's latest Input: "{user_message}"
        
        YOUR GOAL:
        1. Evaluate the user's last answer (be strict but constructive).
        2. Ask the NEXT technical question.
        3. Do not repeat questions.
        4. Keep it concise.
        """
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"AI Error: {str(e)}"

# --- ENDPOINTS ---
@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    ai_reply = generate_interview_response(
        request.role, 
        request.level, 
        request.message, 
        request.history
    )
    return {"reply": ai_reply}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)