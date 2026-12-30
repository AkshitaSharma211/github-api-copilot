import os
from dotenv import load_dotenv
from typing import TypedDict, Literal
from groq import Groq
import requests
import sys

sys.path.append("scripts/retrieval")
from hybrid_search import hybrid_search
from generate import answer as generate_answer_fn

from langgraph.graph import StateGraph, END

load_dotenv()
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class AgentState(TypedDict):
    query: str
    decision: Literal["retrieve", "api_call", ""]
    context: str
    answer: str


def router_node(state: AgentState) -> AgentState:
    query = state["query"]
    prompt = f"""Decide how to answer this query about GitHub's API/docs.

- "retrieve": query asks how something works, what something means, or general conceptual/reference info (stable, doesn't change over time)
- "api_call": query asks for CURRENT live data about a specific repo — current issue count, current stars, latest commit, latest release (changes over time)

Query: {query}

Respond with ONLY one word: retrieve or api_call"""

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
    )
    decision_raw = response.choices[0].message.content.strip().lower()
    decision = "api_call" if "api_call" in decision_raw else "retrieve"
    return {**state, "decision": decision}


def api_call_node(state: AgentState) -> AgentState:
    resp = requests.get("https://api.github.com/repos/github/docs")
    data = resp.json()
    context = (
        f"Repo: {data.get('full_name')}\n"
        f"Open issues: {data.get('open_issues_count')}\n"
        f"Stars: {data.get('stargazers_count')}\n"
        f"Latest update: {data.get('updated_at')}"
    )
    return {**state, "context": context}


def generate_node(state: AgentState) -> AgentState:
    if state["decision"] == "retrieve":
        result = generate_answer_fn(state["query"])  # retrieves internally
        final_answer = result["answer"] if isinstance(result, dict) else str(result)
    else:
        final_answer = f"Based on live GitHub data:\n{state['context']}"
    return {**state, "answer": final_answer}


def route_decision(state: AgentState) -> str:
    return state["decision"]


# ---- Build the actual LangGraph StateGraph ----
graph = StateGraph(AgentState)
graph.add_node("router", router_node)
graph.add_node("api_call", api_call_node)
graph.add_node("generate", generate_node)

graph.set_entry_point("router")

graph.add_conditional_edges(
    "router",
    route_decision,
    {
        "retrieve": "generate",   # retrieve path skips straight to generate (it retrieves internally)
        "api_call": "api_call",
    },
)

graph.add_edge("api_call", "generate")
graph.add_edge("generate", END)

app = graph.compile()
# ------------------------------------------------


def run_agent(query: str) -> dict:
    initial_state: AgentState = {"query": query, "decision": "", "context": "", "answer": ""}
    return app.invoke(initial_state)


if __name__ == "__main__":
    test_queries = [
        "How does OAuth device flow work in GitHub Apps?",
        "How many open issues does the repo currently have?",
    ]
    for q in test_queries:
        result = run_agent(q)
        print(f"\nQuery: {q}")
        print(f"Path: {result['decision']}")
        print(f"Answer: {result['answer']}")