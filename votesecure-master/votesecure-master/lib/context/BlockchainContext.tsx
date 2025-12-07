'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { blockchainService } from '../services/blockchain';
import { firebaseVoterService } from '../services/firebaseVoter';

interface ElectionStats {
  totalCandidates: number;
  totalVoters: number;
  totalVotes: number;
  startTime: number;
  endTime: number;
}

interface Candidate {
  id: number;
  name: string;
  party: string;
  city: string;
  cnic: string;
  voteCount: number;
}

interface Winner extends Candidate {
  percentage: number;
}

interface BlockchainContextType {
  isConnected: boolean;
  account: string | null;
  electionState: number;
  electionStats: ElectionStats;
  candidates: Candidate[];
  loading: boolean;
  error: string | null;
  connectWallet: () => Promise<boolean>;
  disconnect: () => void;
  refreshData: () => Promise<void>;
  castVote: (candidateId: number, voterCNIC: number, cnicString: string) => Promise<void>;
  registerVoter: (name: string, cnic: string, city: string) => Promise<void>;
  getWinner: () => Promise<Winner | null>;
  clearError: () => void;
}

const BlockchainContext = createContext<BlockchainContextType | undefined>(undefined);

export const useBlockchain = () => {
  const context = useContext(BlockchainContext);
  if (!context) {
    throw new Error('useBlockchain must be used within a BlockchainProvider');
  }
  return context;
};

export const BlockchainProvider = ({ children }: { children: React.ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [electionState, setElectionState] = useState(0);
  const [electionStats, setElectionStats] = useState<ElectionStats>({
    totalCandidates: 0,
    totalVoters: 0,
    totalVotes: 0,
    startTime: 0,
    endTime: 0,
  });
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadElectionData = useCallback(async () => {
    try {
      setLoading(true);
      
      const state = await blockchainService.getElectionState();
      setElectionState(state);
      
      const stats = await blockchainService.getElectionStats();
      setElectionStats(stats);
      
      if (state >= 1) {
        const candidatesData = await blockchainService.getAllCandidates();
        setCandidates(candidatesData);
      }
    } catch (error: any) {
      console.error('Error loading election data:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initializeBlockchain = async () => {
      try {
        if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const connected = await blockchainService.connectWallet();
            if (connected) {
              setIsConnected(true);
              setAccount(blockchainService.getCurrentAccount());
              await loadElectionData();
            }
          }
        }
      } catch (error) {
        console.error('Error initializing blockchain:', error);
      }
    };

    initializeBlockchain();

    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          handleDisconnect();
        } else {
          setAccount(accounts[0]);
          setIsConnected(true);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());

      return () => {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      };
    }
  }, [loadElectionData]);

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const connected = await blockchainService.connectWallet();
      if (connected) {
        setIsConnected(true);
        setAccount(blockchainService.getCurrentAccount());
        await loadElectionData();
        return true;
      }
      return false;
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    blockchainService.disconnect();
    setIsConnected(false);
    setAccount(null);
    setElectionState(0);
    setElectionStats({
      totalCandidates: 0,
      totalVoters: 0,
      totalVotes: 0,
      startTime: 0,
      endTime: 0,
    });
    setCandidates([]);
  };

  const refreshData = async () => {
    if (isConnected) {
      await loadElectionData();
    }
  };

  const castVote = async (candidateId: number, voterCNIC: number, cnicString: string) => {
    try {
      setError(null);
      
      // STEP 1: Check if voter has already voted in Firebase
      const voteCheck = await firebaseVoterService.hasVoterVoted(cnicString);
      
      if (voteCheck.hasVoted) {
        throw new Error(voteCheck.message);
      }
      
      // STEP 2: Execute blockchain vote
      const tx = await blockchainService.vote(candidateId, voterCNIC);
      
      // STEP 3: Mark as voted in Firebase
      await firebaseVoterService.markAsVoted(
        cnicString,
        candidateId,
        tx.transactionHash
      );
      
      await loadElectionData();
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  const registerVoter = async (name: string, cnic: string, city: string) => {
    try {
      setError(null);
      
      if (!account) {
        throw new Error('Wallet not connected');
      }
      
      // STEP 1: Validate eligibility in Firebase
      const validation = await firebaseVoterService.validateVoterEligibility(
        cnic,
        name,
        account
      );
      
      if (!validation.isValid) {
        throw new Error(validation.message);
      }
      
      // STEP 2: Execute blockchain registration
      const cnicNumber = parseInt(cnic.replace(/-/g, ''));
      const tx = await blockchainService.registerVoter(name, cnicNumber, city);
      
      // STEP 3: Update Firebase with registration details
      await firebaseVoterService.registerVoter(
        cnic,
        account,
        tx.transactionHash
      );
      
      await loadElectionData();
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  const getWinner = async (): Promise<Winner | null> => {
    try {
      return await blockchainService.getWinner();
    } catch (error: any) {
      setError(error.message);
      return null;
    }
  };

  const clearError = () => setError(null);

  const value: BlockchainContextType = {
    isConnected,
    account,
    electionState,
    electionStats,
    candidates,
    loading,
    error,
    connectWallet,
    disconnect: handleDisconnect,
    refreshData,
    castVote,
    registerVoter,
    getWinner,
    clearError,
  };

  return (
    <BlockchainContext.Provider value={value}>
      {children}
    </BlockchainContext.Provider>
  );
};
