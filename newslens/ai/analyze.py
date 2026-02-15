import sys
import json
import re
from newspaper import Article
from transformers import pipeline

# Load models once
sentiment_model = pipeline("sentiment-analysis")
ner_model = pipeline("ner", aggregation_strategy="simple")

def extract_key_points(text):
    text = re.sub(r'\s+', ' ', text)
    sentences = re.split(r'(?<=[.!?]) +', text)

    key_points = []
    for sentence in sentences:
        sentence = sentence.strip()
        if 40 < len(sentence) < 250:
            key_points.append(sentence)
        if len(key_points) == 5:
            break
    return key_points

def detect_supported_person(text):
    entities = ner_model(text[:1000])

    persons = [ent["word"] for ent in entities if ent["entity_group"] == "PER"]

    if not persons:
        return "Unknown"

    sentiment = sentiment_model(text[:512])[0]["label"]

    # Simple logic:
    # If sentiment positive → assume first major person supported
    # If negative → assume article against first person
    main_person = persons[0]

    if sentiment == "POSITIVE":
        return f"Tone appears favorable toward {main_person}"
    elif sentiment == "NEGATIVE":
        return f"Tone appears critical of {main_person}"
    else:
        return f"Tone appears neutral toward {main_person}"

def analyze_article(url):
    try:
        article = Article(url)
        article.download()
        article.parse()

        text = article.text

        if not text:
            return {"error": "Unable to extract article content."}

        key_points = extract_key_points(text)
        bias_person = detect_supported_person(text)

        return {
            "title": article.title,
            "key_points": key_points,
            "bias_analysis": bias_person
        }

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No URL provided"}))
    else:
        url = sys.argv[1]
        result = analyze_article(url)
        print(json.dumps(result))
