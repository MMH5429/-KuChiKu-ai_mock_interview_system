import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Configure the API client
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# Initialize the model
model = genai.GenerativeModel(model_name=os.getenv("MODEL_NAME"))

# Define a simple prompt
prompt = "Explain the concept of recursion in programming."

# Generate content
response = model.generate_content(prompt)

# Print the response
print("Gemini Model Response:", response.text)
