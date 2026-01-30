import requests
import os

BASE_URL = "http://127.0.0.1:8000"

def test_health():
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Health Check: {response.json()}")
    except Exception as e:
        print(f"Health Check Failed: {e}")

def test_endpoints():
    # 1. Test Resume Upload (Text file)
    with open("dummy_resume.txt", "w") as f:
        f.write("John Doe\nSoftware Engineer\nExperience: 5 years in Python and React.")
    
    files = {'file': ('dummy_resume.txt', open('dummy_resume.txt', 'rb'), 'text/plain')}
    try:
        response = requests.post(f"{BASE_URL}/api/upload-resume", files=files)
        print(f"Upload Response: {response.json()}")
        resume_text = response.json().get("text", "")
    except Exception as e:
        print(f"Upload Failed: {e}")
        return

    # 2. Test Question Generation
    payload = {
        "resume_text": resume_text,
        "job_description": "Looking for a Senior Python Developer with FastAPI experience.",
        "count": 3,
        "interview_type": "Managerial / Tech-Manager Round"
    }
    try:
        response = requests.post(f"{BASE_URL}/api/generate-questions", json=payload)
        data = response.json()
        print(f"Questions Response ({payload['interview_type']}): {data}")
        if "questions" not in data or not isinstance(data["questions"], list):
             print("ERROR: Invalid Questions Format! Expected {'questions': [...]}")
        else:
             print("Questions Format Verified [OK]")

        # 3. Test Evaluation
        eval_payload = {
            "job_description": payload["job_description"],
            "qa_list": [
                {"question": data["questions"][0], "answer": "I have used FastAPI for 2 years."}
            ]
        }
        eval_response = requests.post(f"{BASE_URL}/api/evaluate", json=eval_payload)
        eval_data = eval_response.json()
        print(f"Evaluation Response: {eval_data}")
        if "score" in eval_data:
            print("Evaluation Format Verified [OK]")

    except Exception as e:
        print(f"Test Failed: {e}")

if __name__ == "__main__":
    test_health()
    test_endpoints()
