# Carteira

**Carteira** (pronounced: kar-TAY-rah) is a personal HD (Hierarchical Deterministic) blockchain wallet generator that allows you to create and manage wallets for multiple blockchains from a single master seed phrase.

## About the Name

The name "Carteira" comes from the Portuguese translation of the word "wallet". Just like a physical wallet holds your money and cards, Carteira securely manages your cryptocurrency keys across different blockchains.

## Features

- **HD Wallet Generation**: Generate wallets using BIP39 mnemonic seed phrases
- **Multi-Blockchain Support**: Create wallets for Solana, Ethereum, and Bitcoin simultaneously
- **Single Master Seed**: All wallets derive from one master seed phrase using standard BIP derivation paths
- **Secure by Default**: Private keys are hidden by default with optional reveal
- **Easy Copy**: One-click copy for seed phrases and public keys
- **Modern UI**: Built with Next.js, React, and shadcn/ui components
- **Dark Mode**: Beautiful dark theme with smooth transitions

## Supported Blockchains

- **Solana**: Native SegWit addresses (BIP44 path: `m/44'/501'/{index}'/0'`)
- **Ethereum**: Standard HD wallet addresses (BIP44 path: `m/44'/60'/0'/0/{index}`)
- **Bitcoin**: Native SegWit addresses starting with `bc1` (BIP84 path: `m/84'/0'/0'/0/{index}`)

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (v1.3.5 or higher)
- Node.js 20+ (if not using Bun)

### Installation

```bash
# Install dependencies
bun install

# Run development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
bun run build
bun run start
```

## Usage

1. **Generate New Wallet**: Leave the seed phrase input blank and click "Generate Wallet" to create a new BIP39 mnemonic
2. **Import Existing Wallet**: Paste your existing seed phrase and click "Generate Wallet"
3. **View Seed Phrase**: Click on the "Seed Phrase" dropdown and click the blurred area to reveal
4. **Add More Wallets**: Click "Add Wallet" to generate additional accounts from the same master seed
5. **View Private Keys**: Click the eye icon next to any private key to reveal it
6. **Copy Keys**: Click the copy icon to copy any public key or seed phrase

## Security Notes

**Important**: This is a client-side wallet generator. Your seed phrases and private keys are never transmitted over the network. However, always:

- Keep your seed phrase secure and private
- Never share your seed phrase or private keys
- Use this tool in a secure, private environment
- Consider using a hardware wallet for large amounts

## Tech Stack

- **Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Crypto Libraries**: 
  - `bip39` - Mnemonic generation
  - `ethers` - Ethereum wallet generation
  - `@solana/web3.js` - Solana wallet generation
  - `bitcoinjs-lib` - Bitcoin wallet generation

