import { ethers } from "ethers"

// Mock ABI for the Land Fractionalization Contract
export const LAND_CONTRACT_ABI = [
  // Admin functions
  "function tokenizeLand(string memory location, uint256 acreage, string memory metadataURL) external onlyOwner",
  "function setTokenPrice(uint256 landId, uint256 price) external onlyOwner",
  "function setPlatformFee(uint256 fee) external onlyOwner",
  "function withdrawFees() external onlyOwner",
  "function setLandStatus(uint256 landId, bool active) external onlyOwner",
  "function transferOwnership(address newOwner) external onlyOwner",

  // User functions
  "function buyFromAdmin(uint256 landId, uint256 tokenAmount) external payable",
  "function listForSale(uint256 landId, uint256 tokenAmount, uint256 pricePerToken) external",
  "function buyFromUser(uint256 saleId) external payable",
  "function cancelSale(uint256 saleId) external",

  // View functions
  "function getLandDetails(uint256 landId) external view returns (string memory location, uint256 acreage, string memory metadataURL, bool active, uint256 totalTokens, uint256 tokenPrice)",
  "function getUserTokenBalance(address user, uint256 landId) external view returns (uint256)",
  "function getAllLands() external view returns (uint256[] memory)",
  "function getActiveSales() external view returns (uint256[] memory)",
  "function getSaleDetails(uint256 saleId) external view returns (address seller, uint256 landId, uint256 tokenAmount, uint256 pricePerToken, bool active)",
  "function owner() external view returns (address)",
  "function platformFee() external view returns (uint256)",
  "function getContractBalance() external view returns (uint256)",

  // Events
  "event LandTokenized(uint256 indexed landId, string location, uint256 acreage, string metadataURL)",
  "event TokensPurchased(address indexed buyer, uint256 indexed landId, uint256 tokenAmount, uint256 totalCost)",
  "event TokensListedForSale(uint256 indexed saleId, address indexed seller, uint256 indexed landId, uint256 tokenAmount, uint256 pricePerToken)",
  "event TokensSold(uint256 indexed saleId, address indexed buyer, address indexed seller, uint256 tokenAmount, uint256 totalCost)",
] as const

// Contract configuration
export const CONTRACT_CONFIG = {
  // Replace with your deployed contract address
  address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x1234567890123456789012345678901234567890",
  chainId: Number.parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "11155111"), // Default to Sepolia testnet instead of mainnet
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
}

// Types for contract interactions
export interface LandDetails {
  location: string
  acreage: number
  metadataURL: string
  active: boolean
  totalTokens: number
  tokenPrice: string
}

export interface SaleDetails {
  seller: string
  landId: number
  tokenAmount: number
  pricePerToken: string
  active: boolean
}

export interface UserTransaction {
  type: "purchase" | "sale" | "listing"
  landId: number
  tokenAmount: number
  price: string
  timestamp: number
  txHash: string
}

// Contract instance helper
export function getContract(signerOrProvider: ethers.Signer | ethers.Provider) {
  return new ethers.Contract(CONTRACT_CONFIG.address, LAND_CONTRACT_ABI, signerOrProvider)
}

// Provider setup
export function getProvider() {
  if (typeof window !== "undefined" && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum)
  }

  const rpcUrl = CONTRACT_CONFIG.rpcUrl
  if (rpcUrl.includes("your-api-key")) {
    console.error("[v0] Invalid RPC URL detected. Please set NEXT_PUBLIC_RPC_URL environment variable.")
    throw new Error("RPC URL not configured. Please set NEXT_PUBLIC_RPC_URL environment variable.")
  }

  return new ethers.JsonRpcProvider(rpcUrl)
}
