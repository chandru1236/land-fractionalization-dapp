import { ethers } from "ethers"
import { getContract, getProvider, CONTRACT_CONFIG } from "./contract"
import type { LandDetails, SaleDetails } from "./contract"

// Utility functions for blockchain interactions
export class BlockchainService {
  private provider: ethers.Provider
  private signer: ethers.Signer | null = null

  constructor() {
    this.provider = getProvider()
  }

  async connectWallet(): Promise<string | null> {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("MetaMask not found")
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send("eth_requestAccounts", [])
      this.signer = await provider.getSigner()
      return await this.signer.getAddress()
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      return null
    }
  }

  async switchNetwork(): Promise<boolean> {
    if (typeof window === "undefined" || !window.ethereum) return false

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${CONTRACT_CONFIG.chainId.toString(16)}` }],
      })
      return true
    } catch (error) {
      console.error("Failed to switch network:", error)
      return false
    }
  }

  // Admin functions
  async tokenizeLand(location: string, acreage: number, metadataURL: string): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const tx = await contract.tokenizeLand(location, acreage, metadataURL)
    return tx.hash
  }

  async setTokenPrice(landId: number, price: string): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const priceInWei = ethers.parseEther(price)
    const tx = await contract.setTokenPrice(landId, priceInWei)
    return tx.hash
  }

  async setPlatformFee(feePercentage: number): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const tx = await contract.setPlatformFee(feePercentage * 100) // Convert to basis points
    return tx.hash
  }

  async withdrawFees(): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const tx = await contract.withdrawFees()
    return tx.hash
  }

  async setLandStatus(landId: number, active: boolean): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const tx = await contract.setLandStatus(landId, active)
    return tx.hash
  }

  // User functions
  async buyFromAdmin(landId: number, tokenAmount: number): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const landDetails = await this.getLandDetails(landId)
    const totalCost = ethers.parseEther(landDetails.tokenPrice) * BigInt(tokenAmount)

    const tx = await contract.buyFromAdmin(landId, tokenAmount, { value: totalCost })
    return tx.hash
  }

  async listForSale(landId: number, tokenAmount: number, pricePerToken: string): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const priceInWei = ethers.parseEther(pricePerToken)
    const tx = await contract.listForSale(landId, tokenAmount, priceInWei)
    return tx.hash
  }

  async buyFromUser(saleId: number): Promise<string> {
    if (!this.signer) throw new Error("Wallet not connected")

    const contract = getContract(this.signer)
    const saleDetails = await this.getSaleDetails(saleId)
    const totalCost = ethers.parseEther(saleDetails.pricePerToken) * BigInt(saleDetails.tokenAmount)

    const tx = await contract.buyFromUser(saleId, { value: totalCost })
    return tx.hash
  }

  // View functions
  async getLandDetails(landId: number): Promise<LandDetails> {
    const contract = getContract(this.provider)
    const result = await contract.getLandDetails(landId)

    return {
      location: result[0],
      acreage: Number(result[1]),
      metadataURL: result[2],
      active: result[3],
      totalTokens: Number(result[4]),
      tokenPrice: ethers.formatEther(result[5]),
    }
  }

  async getAllLands(): Promise<number[]> {
    const contract = getContract(this.provider)
    const result = await contract.getAllLands()
    return result.map((id: bigint) => Number(id))
  }

  async getUserTokenBalance(userAddress: string, landId: number): Promise<number> {
    const contract = getContract(this.provider)
    const balance = await contract.getUserTokenBalance(userAddress, landId)
    return Number(balance)
  }

  async getActiveSales(): Promise<number[]> {
    const contract = getContract(this.provider)
    const result = await contract.getActiveSales()
    return result.map((id: bigint) => Number(id))
  }

  async getSaleDetails(saleId: number): Promise<SaleDetails> {
    const contract = getContract(this.provider)
    const result = await contract.getSaleDetails(saleId)

    return {
      seller: result[0],
      landId: Number(result[1]),
      tokenAmount: Number(result[2]),
      pricePerToken: ethers.formatEther(result[3]),
      active: result[4],
    }
  }

  async isOwner(address: string): Promise<boolean> {
    const contract = getContract(this.provider)
    const owner = await contract.owner()
    return owner.toLowerCase() === address.toLowerCase()
  }

  async getContractBalance(): Promise<string> {
    const contract = getContract(this.provider)
    const balance = await contract.getContractBalance()
    return ethers.formatEther(balance)
  }

  async getPlatformFee(): Promise<number> {
    const contract = getContract(this.provider)
    const fee = await contract.platformFee()
    return Number(fee) / 100 // Convert from basis points to percentage
  }
}

// Singleton instance
export const blockchainService = new BlockchainService()
