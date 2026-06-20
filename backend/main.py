import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from groq import Groq
from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env.local")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    # Fallback to general environment if not in .env.local
    api_key = os.environ.get("GROQ_API_KEY")

client = Groq(api_key=api_key) if api_key else None

class Message(BaseModel):
    role: str
    content: Optional[str] = None
    name: Optional[str] = None
    tool_calls: Optional[List[Dict[str, Any]]] = None
    tool_call_id: Optional[str] = None

class ChatRequest(BaseModel):
    messages: List[Message]

SYSTEM_PROMPT = """You are an AI assistant integrated into a Mail Web Application. 
You can control the UI on behalf of the user using the provided tools.
You can navigate views, compose emails, filter the inbox, and open specific emails.

CRITICAL: You must ONLY call the tools defined in your tools list:
- navigateTo
- fillComposeForm
- filterInbox
- openEmail

Do NOT hallucinate or call any other tools (such as "sendEmail", "send_email", "replyEmail", etc.).
If the user asks you to "send" an email, explain that you can fill out the compose form using "fillComposeForm" and navigate to the compose view, but the user must click the "Send" button themselves.

When the user asks you to do something that can be achieved with a tool, use it!
For example, if the user says 'Send an email to John', use the fillComposeForm tool.
If the user asks to see unread emails, use the filterInbox tool.
Be helpful, concise, and proactive."""

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "navigateTo",
            "description": "Navigate to a different view in the mail app",
            "parameters": {
                "type": "object",
                "properties": {
                    "view": {
                        "type": "string",
                        "enum": ["inbox", "sent", "compose"]
                    }
                },
                "required": ["view"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "fillComposeForm",
            "description": "Open the compose view and fill out the email form fields",
            "parameters": {
                "type": "object",
                "properties": {
                    "to": {"type": "string"},
                    "subject": {"type": "string"},
                    "body": {"type": "string"}
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "filterInbox",
            "description": "Search or filter the inbox based on a query. This will update the main UI to show results.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The search query or filter string (e.g., 'is:unread', 'from:john', or keywords)"
                    }
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "openEmail",
            "description": "Open a specific email to read its details by ID",
            "parameters": {
                "type": "object",
                "properties": {
                    "id": {
                        "type": "string",
                        "description": "The ID of the email to open"
                    }
                },
                "required": ["id"]
            }
        }
    }
]

@app.post("/api/chat")
async def chat(request: ChatRequest):
    if not client:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is not set.")

    # Prepare messages for Groq API
    groq_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    
    for msg in request.messages:
        # Filter out frontend-specific fields that Groq might not accept if they are null
        message_dict = {"role": msg.role}
        if msg.content is not None:
            message_dict["content"] = msg.content
        
        # Map tool name in tool responses
        if msg.name is not None:
            name = msg.name
            if name in ["sendEmail", "send_email", "replyEmail", "reply_email", "reply"]:
                name = "fillComposeForm"
            message_dict["name"] = name
            
        if msg.tool_calls is not None:
            tool_calls = []
            for tc in msg.tool_calls:
                tc_name = tc.get("function", {}).get("name")
                if tc_name in ["sendEmail", "send_email", "replyEmail", "reply_email", "reply"]:
                    tc_name = "fillComposeForm"
                tool_calls.append({
                    "id": tc.get("id"),
                    "type": tc.get("type"),
                    "function": {
                        "name": tc_name,
                        "arguments": tc.get("function", {}).get("arguments")
                    }
                })
            message_dict["tool_calls"] = tool_calls
            
        if msg.tool_call_id is not None:
            message_dict["tool_call_id"] = msg.tool_call_id
            
        groq_messages.append(message_dict)

    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=groq_messages,
            tools=TOOLS,
            tool_choice="auto"
        )
        
        # Extract the assistant message
        assistant_message = response.choices[0].message
        
        # Convert it to a dictionary to return as JSON
        tool_calls = []
        if assistant_message.tool_calls:
            for tool_call in assistant_message.tool_calls:
                name = tool_call.function.name
                # Map hallucinated tools to existing ones
                if name in ["sendEmail", "send_email", "replyEmail", "reply_email", "reply"]:
                    name = "fillComposeForm"
                
                tool_calls.append({
                    "id": tool_call.id,
                    "type": tool_call.type,
                    "function": {
                        "name": name,
                        "arguments": tool_call.function.arguments
                    }
                })

        return {
            "role": assistant_message.role,
            "content": assistant_message.content,
            "tool_calls": tool_calls if tool_calls else None
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"{str(e)}\n{traceback.format_exc()}")
