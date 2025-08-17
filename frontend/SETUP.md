# GitHub Codespaces Setup for LandShare Platform

## 1. Create GitHub Repository
1. Push your code to a GitHub repository
2. Go to your repository on GitHub
3. Click the green "Code" button
4. Select "Codespaces" tab
5. Click "Create codespace on main"

## 2. Environment Variables Setup
Create a `.env.local` file in your project root:

\`\`\`bash
# Blockchain Configuration
NEXT_PUBLIC_CONTRACT_ADDRESS=your_deployed_contract_address
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
\`\`\`

## 3. Get Required API Keys

### Alchemy API Key (Recommended)
1. Go to [alchemy.com](https://alchemy.com)
2. Sign up for free account
3. Create new app for Ethereum Sepolia
4. Copy API key to `NEXT_PUBLIC_RPC_URL`

### Alternative Free RPC (No API Key Required)
\`\`\`bash
NEXT_PUBLIC_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
\`\`\`

## 4. Install Dependencies
\`\`\`bash
npm install
\`\`\`

## 5. Run Development Server
\`\`\`bash
npm run dev
\`\`\`

## 6. Deploy Smart Contract (Optional)
1. Install Hardhat: `npm install --save-dev hardhat`
2. Create contract deployment scripts
3. Deploy to Sepolia testnet
4. Update `NEXT_PUBLIC_CONTRACT_ADDRESS`

## 7. Test Wallet Connection
1. Install MetaMask browser extension
2. Add Sepolia testnet to MetaMask
3. Get test ETH from Sepolia faucet
4. Connect wallet to your app

## Network Configuration
- **Testnet**: Sepolia (Chain ID: 11155111)
- **Mainnet**: Ethereum (Chain ID: 1)
- **RPC**: Alchemy or public nodes
