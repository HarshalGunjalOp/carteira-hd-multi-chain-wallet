'use client'

import React, { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'
import { Eye, EyeOff, Copy, ChevronDown, Trash2, Plus, Check } from 'lucide-react'
import * as bip39 from 'bip39'
import { derivePath } from 'ed25519-hd-key'
import nacl from 'tweetnacl'
import { Keypair } from '@solana/web3.js'
import { ethers } from 'ethers'
import * as bitcoin from 'bitcoinjs-lib'
import * as ecc from 'tiny-secp256k1'
import BIP32Factory from 'bip32'

const bip32 = BIP32Factory(ecc)

interface WalletAccount {
  index: number
  solana: { publicKey: string; privateKey: string }
  ethereum: { publicKey: string; privateKey: string }
  bitcoin: { publicKey: string; privateKey: string }
}

export const Wallet = () => {
  const [seedPhrase, setSeedPhrase] = useState('')
  const [generatedSeedPhrase, setGeneratedSeedPhrase] = useState('')
  const [wallets, setWallets] = useState<WalletAccount[]>([])
  const [isSeedVisible, setIsSeedVisible] = useState(false)
  const [isCollapsibleOpen, setIsCollapsibleOpen] = useState(false)
  const [visiblePrivateKeys, setVisiblePrivateKeys] = useState<{ [key: string]: boolean }>({})
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({})

  const generateWallet = () => {
    let mnemonic = seedPhrase.trim()
    
    // Generate new seed phrase if none provided
    if (!mnemonic) {
      mnemonic = bip39.generateMnemonic()
      setGeneratedSeedPhrase(mnemonic)
      setIsCollapsibleOpen(true)
    } else {
      // Validate the provided seed phrase
      if (!bip39.validateMnemonic(mnemonic)) {
        alert('Invalid seed phrase. Please check and try again.')
        return
      }
      setGeneratedSeedPhrase(mnemonic)
      setIsCollapsibleOpen(true)
      // Generate first wallet with the provided seed phrase
      createWallet(mnemonic, wallets.length)
    }
  }

  const createWallet = (seedPhraseToUse: string, index: number) => {
    const seed = bip39.mnemonicToSeedSync(seedPhraseToUse)

    // Solana wallet
    const solanaPath = `m/44'/501'/${index}'/0'`
    const solanaDerived = derivePath(solanaPath, seed.toString('hex')).key
    const solanaKeypair = nacl.sign.keyPair.fromSeed(solanaDerived)
    const solanaPublicKey = Keypair.fromSecretKey(solanaKeypair.secretKey).publicKey.toBase58()
    const solanaPrivateKey = Buffer.from(solanaKeypair.secretKey).toString('hex')

    // Ethereum wallet
    const ethPath = `m/44'/60'/0'/0/${index}`
    const ethNode = ethers.HDNodeWallet.fromSeed(seed).derivePath(ethPath)
    const ethPublicKey = ethNode.address
    const ethPrivateKey = ethNode.privateKey

    // Bitcoin wallet (SegWit - bc1 addresses)
    const btcPath = `m/84'/0'/0'/0/${index}`
    const btcRoot = bip32.fromSeed(seed)
    const btcChild = btcRoot.derivePath(btcPath)
    const { address: btcPublicKey } = bitcoin.payments.p2wpkh({
      pubkey: btcChild.publicKey,
      network: bitcoin.networks.bitcoin,
    })
    const btcPrivateKey = btcChild.privateKey ? Buffer.from(btcChild.privateKey).toString('hex') : ''

    const newWallet: WalletAccount = {
      index: index + 1,
      solana: { publicKey: solanaPublicKey, privateKey: solanaPrivateKey },
      ethereum: { publicKey: ethPublicKey, privateKey: ethPrivateKey },
      bitcoin: { publicKey: btcPublicKey || '', privateKey: btcPrivateKey },
    }

    setWallets(prev => [...prev, newWallet])
  }

  const addWallet = () => {
    if (!generatedSeedPhrase) {
      alert('Please generate a wallet first')
      return
    }
    createWallet(generatedSeedPhrase, wallets.length)
  }

  const clearWallets = () => {
    setWallets([])
    setGeneratedSeedPhrase('')
    setSeedPhrase('')
    setVisiblePrivateKeys({})
    setCopiedStates({})
    setIsSeedVisible(false)
    setIsCollapsibleOpen(false)
  }

  const togglePrivateKeyVisibility = (key: string) => {
    setVisiblePrivateKeys({
      ...visiblePrivateKeys,
      [key]: !visiblePrivateKeys[key],
    })
  }

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopiedStates(prev => ({ ...prev, [key]: true }))
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [key]: false }))
    }, 5000)
  }

  const handleCollapsibleChange = (open: boolean) => {
    setIsCollapsibleOpen(open)
    // Blur seed phrase when closing
    if (!open) {
      setIsSeedVisible(false)
    }
  }

  return (
    <div className="flex min-h-screen w-screen flex-col items-center justify-start p-8">
      <div className="mb-10 mt-10 text-center">
        <h1 className="text-6xl font-bold text-foreground">Carteira</h1>
        <p className="text-sm text-foreground">Your personal HD blockchain wallet</p>
      </div>

      <div className="w-full max-w-4xl space-y-6 pb-16">
        <div className="flex w-full gap-2">
          <Input
            type="text"
            placeholder="Enter your seed phrase (Or leave blank to generate a new one)"
            className="flex-1"
            value={seedPhrase}
            onChange={(e) => setSeedPhrase(e.target.value)}
            disabled={!!generatedSeedPhrase}
          />
          <Button onClick={generateWallet} disabled={!!generatedSeedPhrase}>
            Generate Wallet
          </Button>
        </div>

        {generatedSeedPhrase && (
          <Collapsible open={isCollapsibleOpen} onOpenChange={handleCollapsibleChange}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="w-full justify-between">
                <span>Seed Phrase</span>
                <ChevronDown className="h-4 w-4 transition-transform duration-200" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <Card>
                <CardContent className="pt-6">
                  <div
                    className={`relative cursor-pointer rounded-lg border p-4 ${
                      !isSeedVisible ? 'blur-md' : ''
                    }`}
                    onClick={() => !isSeedVisible && setIsSeedVisible(true)}
                  >
                    <p className="break-all text-sm">{generatedSeedPhrase}</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {isSeedVisible && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsSeedVisible(false)}
                      >
                        <EyeOff className="mr-2 h-4 w-4" />
                        Hide
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(generatedSeedPhrase, 'seed')}
                      className="relative"
                    >
                      <Copy className={`mr-2 h-4 w-4 transition-all duration-300 ${copiedStates['seed'] ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`} />
                      <Check className={`mr-2 h-4 w-4 absolute left-3 transition-all duration-300 ${copiedStates['seed'] ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
                      Copy Seed Phrase
                    </Button>
                    {!isSeedVisible && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Eye className="h-4 w-4" />
                        <span>Click on the blurred area to reveal</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        )}

        {generatedSeedPhrase && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Vault</h2>
              <div className="flex gap-2">
                <Button onClick={() => addWallet()} variant="default" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Wallet
                </Button>
                <Button onClick={clearWallets} variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear Wallets
                </Button>
              </div>
            </div>

            {wallets.length === 0 && (
              <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                <p>No wallets yet. Click "Add Wallet" to create your first wallet.</p>
              </div>
            )}

            <div className="space-y-4">
              {wallets.map((wallet) => (
                <div key={wallet.index} className="space-y-2">
                  <h3 className="font-medium">Wallet #{wallet.index}</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    {/* Solana Card */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Solana</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Public Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {wallet.solana.publicKey}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="relative shrink-0"
                              onClick={() => copyToClipboard(wallet.solana.publicKey, `sol-pub-${wallet.index}`)}
                            >
                              <Copy className={`h-3 w-3 transition-all duration-300 ${copiedStates[`sol-pub-${wallet.index}`] ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`} />
                              <Check className={`h-3 w-3 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${copiedStates[`sol-pub-${wallet.index}`] ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Private Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {visiblePrivateKeys[`sol-${wallet.index}`]
                                ? wallet.solana.privateKey
                                : '••••••••••••••••••••••••••••••••'}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                togglePrivateKeyVisibility(`sol-${wallet.index}`)
                              }
                            >
                              {visiblePrivateKeys[`sol-${wallet.index}`] ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Ethereum Card */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Ethereum</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Public Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {wallet.ethereum.publicKey}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="relative shrink-0"
                              onClick={() => copyToClipboard(wallet.ethereum.publicKey, `eth-pub-${wallet.index}`)}
                            >
                              <Copy className={`h-3 w-3 transition-all duration-300 ${copiedStates[`eth-pub-${wallet.index}`] ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`} />
                              <Check className={`h-3 w-3 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${copiedStates[`eth-pub-${wallet.index}`] ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Private Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {visiblePrivateKeys[`eth-${wallet.index}`]
                                ? wallet.ethereum.privateKey
                                : '••••••••••••••••••••••••••••••••'}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                togglePrivateKeyVisibility(`eth-${wallet.index}`)
                              }
                            >
                              {visiblePrivateKeys[`eth-${wallet.index}`] ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Bitcoin Card */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Bitcoin</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Public Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {wallet.bitcoin.publicKey}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="relative shrink-0"
                              onClick={() => copyToClipboard(wallet.bitcoin.publicKey, `btc-pub-${wallet.index}`)}
                            >
                              <Copy className={`h-3 w-3 transition-all duration-300 ${copiedStates[`btc-pub-${wallet.index}`] ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`} />
                              <Check className={`h-3 w-3 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${copiedStates[`btc-pub-${wallet.index}`] ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Private Key</p>
                          <div className="flex items-center gap-2">
                            <p className="flex-1 break-all text-xs font-mono">
                              {visiblePrivateKeys[`btc-${wallet.index}`]
                                ? wallet.bitcoin.privateKey
                                : '••••••••••••••••••••••••••••••••'}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                togglePrivateKeyVisibility(`btc-${wallet.index}`)
                              }
                            >
                              {visiblePrivateKeys[`btc-${wallet.index}`] ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
