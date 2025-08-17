"use client"

import { useState, useEffect, useCallback } from "react"
import { blockchainService } from "@/lib/blockchain-utils"

interface WalletState {
  address: string | null
  isConnected: boolean
  isConnecting: boolean
  isOwner: boolean
  error: string | null
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    isOwner: false,
    error: null,
  })

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isConnecting: true, error: null }))

    try {
      const address = await blockchainService.connectWallet()
      if (address) {
        const isOwner = await blockchainService.isOwner(address)
        setState({
          address,
          isConnected: true,
          isConnecting: false,
          isOwner,
          error: null,
        })
      } else {
        setState((prev) => ({
          ...prev,
          isConnecting: false,
          error: "Failed to connect wallet",
        }))
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }))
    }
  }, [])

  const disconnect = useCallback(() => {
    setState({
      address: null,
      isConnected: false,
      isConnecting: false,
      isOwner: false,
      error: null,
    })
  }, [])

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" })
          if (accounts.length > 0) {
            const isOwner = await blockchainService.isOwner(accounts[0])
            setState({
              address: accounts[0],
              isConnected: true,
              isConnecting: false,
              isOwner,
              error: null,
            })
          }
        } catch (error) {
          console.error("Failed to check wallet connection:", error)
        }
      }
    }

    checkConnection()
  }, [])

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect()
        } else {
          setState((prev) => ({ ...prev, address: accounts[0] }))
        }
      }

      window.ethereum.on("accountsChanged", handleAccountsChanged)
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
      }
    }
  }, [disconnect])

  return {
    ...state,
    connect,
    disconnect,
  }
}
