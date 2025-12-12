import os
import zipfile
from cnnClassifier import logger
from cnnClassifier.utils.common import get_size
from cnnClassifier.entity.config_entity import DataIngestionConfig
from pathlib import Path
import subprocess
import time 

class DataIngestion:
    def __init__(self,config: DataIngestionConfig):
        self.config = config
        
    def download_file(self):

       datasets_mao = {self.config.local_data_file_1:self.config.source_URL_1, self.config.local_data_file_2:self.config.source_URL_2}
       for local_file, source_url in datasets_mao.items():
            max_retries = 5
            if os.path.exists(local_file):
                logger.info(f"file already exists of size: {get_size(Path(local_file))}")
                continue  # Skip download if file already exists
            for attempt in range(max_retries):
                
                print(f"Attempting download for {source_url} (Attempt {attempt + 1}/{max_retries})...")
                
                # NOTE: Using the official CLI for robustness
                command = f'kaggle datasets download {source_url} --path artifacts/data_ingestion'
                
                try:
                    # Execute the command
                    result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
                    print(f"✅ Download successful for {source_url}!")
                    logger.info(f"file downloaded successfully and is of size: {get_size(Path(local_file))}")    
                    break  # Exit the retry loop on success
                except subprocess.CalledProcessError as e:
                    if attempt < max_retries - 1:
                        print(f"❌ Download failed for {source_url}. Retrying in 5 seconds...")
                        # Wait before the next retry
                        time.sleep(5) 
                    else:
                        print(f"❌ Download failed for {source_url} after {max_retries} attempts.")
                        print(f"Error details:\n{e.stderr}")
                        raise e # Re-raise the exception if all retries fail
                    
    def extract_zip_file(self):
        """
        zip_file_path: str
        Extracts the zip file into the data directory
        function
        """
        
        unzip_path = self.config.unzip_dir
        os.makedirs(unzip_path, exist_ok = True)
        with zipfile.ZipFile(self.config.local_data_file_1,"r") as zip_ref:
            zip_ref.extractall(unzip_path)
            logger.info(f"extracted to {unzip_path}")
            
        with zipfile.ZipFile(self.config.local_data_file_2,"r") as zip_ref:
            zip_ref.extractall(unzip_path)
            logger.info(f"extracted to {unzip_path}")

            
    