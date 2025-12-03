import requests
import os
import json
import re

# Base URLs for Data Dragon
DDRAGON_BASE_URL = "https://ddragon.leagueoflegends.com/cdn"
VERSIONS_URL = "https://ddragon.leagueoflegends.com/api/versions.json"
TFT_CHAMPION_DATA_PATH = "data/en_US/tft-champion.json"
# The image path within Data Dragon for TFT champions
TFT_CHAMPION_IMAGE_PATH = "img/tft-champion" 

def get_latest_ddragon_version():
    """Fetches the latest Data Dragon version."""
    try:
        response = requests.get(VERSIONS_URL)
        response.raise_for_status()
        versions = response.json()
        # The first version in the list is usually the latest
        return versions[0]
    except requests.exceptions.RequestException as e:
        print(f"Error fetching Data Dragon versions: {e}")
        return None

def fetch_tft_champion_data(version):
    """Fetches TFT champion data for a given Data Dragon version."""
    url = f"{DDRAGON_BASE_URL}/{version}/{TFT_CHAMPION_DATA_PATH}"
    print(f"Fetching champion data from: {url}")
    try:
        response = requests.get(url)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching TFT champion data for version {version}: {e}")
        return None

def clean_champion_id(ddragon_id: str) -> str:
    """Cleans the Data Dragon ID to a simpler format (e.g., 'tft16_tristana')."""
    # Extract the last segment of the path-like ID
    last_segment = ddragon_id.split('/')[-1]
    
    # Check if it starts with 'TFT' followed by digits and underscore,
    # and then word characters. Apostrophes will be handled after match.
    # Using \w for word characters, avoiding specific quote characters in the regex itself
    match = re.match(r'(TFT\d+_\w+)', last_segment) 
    if match:
        clean_id = match.group(1).lower()
        clean_id = clean_id.replace("'", "").replace(" ", "_") # Handle spaces/apostrophes
        return clean_id
    
    # Fallback: if not matching the TFT pattern, just clean the last segment
    clean_id = last_segment.lower()
    clean_id = clean_id.replace("'", "").replace(" ", "_")
    return clean_id


def download_and_process_champion_images(version, champion_data, output_dir="public/champions"):
    """
    Downloads champion images and processes champion data.
    champion_data should be the 'data' key from the tft-champion.json response.
    """
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"Created directory: {output_dir}")

    processed_champions = []

    for ddragon_id, champ_info in champion_data.items():
        # Filter for TFT Set 16 champions using the ddragon_id
        if "TFTSet16" not in ddragon_id:
            continue

        clean_id = clean_champion_id(ddragon_id)
        
        image_name_full = champ_info['image']['full']
        image_url = f"{DDRAGON_BASE_URL}/{version}/{TFT_CHAMPION_IMAGE_PATH}/{image_name_full}"
        image_path = os.path.join(output_dir, image_name_full) # Use full name for download

        # Use the name provided by the API, and the 'tier' for cost
        champion_name = champ_info['name']
        champion_cost = champ_info.get('tier', 0) # Default to 0 if tier is missing

        # Skip if image already exists
        if os.path.exists(image_path):
            print(f"Image {image_name_full} already exists. Skipping download.")
        else:
            print(f"Downloading {image_name_full} from {image_url}...")
            try:
                img_response = requests.get(image_url, stream=True)
                img_response.raise_for_status()
                with open(image_path, 'wb') as f:
                    for chunk in img_response.iter_content(chunk_size=8192):
                        f.write(chunk)
                print(f"Successfully downloaded {image_name_full}")
            except requests.exceptions.RequestException as e:
                print(f"Error downloading {image_name_full}: {e}")
                continue # Skip adding this champion if image failed to download

        # Add to processed list
        processed_champions.append({
            "id": clean_id,
            "name": champion_name,
            "cost": champion_cost,
            "image": image_name_full # Store the full filename as downloaded
        })
    return processed_champions

def main():
    print("Starting TFT Set 16 champion data and image fetch script...")
    
    version = get_latest_ddragon_version()
    if not version:
        print("Could not retrieve latest Data Dragon version. Exiting.")
        return

    print(f"Using Data Dragon version: {version}")

    champion_data_response = fetch_tft_champion_data(version)
    if not champion_data_response or 'data' not in champion_data_response:
        print("Could not fetch valid champion data. Exiting.")
        return

    # The actual champion data is under the 'data' key in the response
    champions_for_processing = champion_data_response['data']

    output_image_dir = "public/champions" 
    final_champion_list = download_and_process_champion_images(version, champions_for_processing, output_image_dir)

    # Save the processed champion list to a JSON file
    output_data_file = "tft_champions_set16_processed.json"
    with open(output_data_file, 'w', encoding='utf-8') as f:
        json.dump(final_champion_list, f, indent=2, ensure_ascii=False)
    
    print(f"\nProcessed Set 16 champion data saved to {output_data_file}")
    print(f"Champion images saved to {output_image_dir}")
    print(f"Found {len(final_champion_list)} Set 16 champions.")
    print("\nNext steps: Manually integrate data from tft_champions_set16_processed.json into src/data/champions.ts.")

if __name__ == "__main__":
    main()
