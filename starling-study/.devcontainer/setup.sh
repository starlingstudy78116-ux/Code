set -e
sudo apt-get update
sudo apt-get install -y ffmpeg python3-venv libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm-dev libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libcups2 libpango-1.0-0 libcairo2
python3 -m venv .venv
.venv/bin/pip install "torch~=2.8.0" "torchaudio~=2.8.0" --index-url https://download.pytorch.org/whl/cpu
.venv/bin/pip install -r requirements.txt
npm install
