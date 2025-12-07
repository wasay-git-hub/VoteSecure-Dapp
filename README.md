# VoteSecure

VoteSecure is a **fully deployed decentralized Voting DApp** built on blockchain technology, designed with a focus on **security, transparency, and trust**. It ensures **tamper-proof voting**, **non-repudiation**, and **real-time verifiable results** using smart contracts and a modern web stack.

---

## Project Structure

- `app/` - Next.js app directory containing pages and layouts
- `components/` - React components including UI components from shadcn/ui
- `lib/` - Utility functions
- `hooks/` - Custom React hooks
- `public/` - Static assets

---

## Features

- **Secure Vote Casting:** Each vote is recorded on-chain and cannot be altered.  
- **Integrity:** Smart contracts enforce tamper-proof election logic.  
- **Non-repudiation:** Every vote is tied to a unique blockchain transaction.  
- **Transparency:** Election results are verifiable in real-time by participants.  
- **Authentication & Authorization:** Only registered voters can participate, verified via Metamask.  
- **Admin Controls:** Start, end, and manage elections securely through smart contract functions.  

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Smart Contract**: Solidity
- **Database**: Firebase 
- **Wallet**: MetaMask
- **Blockchain Network**: Ethereum Sepolia

---

## Architecture

1. **Frontend (Next.js):** Handles UI, user registration, election display, and voting interactions.  
2. **Smart Contracts (Solidity):** Manage candidates, votes, election state, and enforce integrity rules.  
3. **Backend (Firebase):** Stores auxiliary data, user profiles and handles edge cases not done by smart contracts.  
4. **Blockchain Integration (Metamask + Ethereum Sepolia):** Facilitates secure transactions and a pipeline to blockchain.  

---

## Live Demo

VoteSecure is fully deployed on the web: [https://votesecure-blockchain.vercel.app/](https://votesecure-blockchain.vercel.app/)
