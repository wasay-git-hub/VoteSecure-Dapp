import Web3 from 'web3';

declare global {
  interface Window {
    ethereum?: any;
  }
}

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ;
const CONTRACT_ABI = [
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "party",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "cnic",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "city",
				"type": "string"
			}
		],
		"name": "addCandidate",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			}
		],
		"name": "CandidateAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "string",
				"name": "winnerName",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "totalVotes",
				"type": "uint256"
			}
		],
		"name": "ElectionEnded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "total_candidates",
				"type": "uint256"
			}
		],
		"name": "ElectionStarted",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "endElection",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "cnic",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "city",
				"type": "string"
			}
		],
		"name": "registerVoter",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "reset",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "startElection",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "candidateID",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "voterCNIC",
				"type": "uint256"
			}
		],
		"name": "vote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "voter",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "candidateId",
				"type": "uint256"
			}
		],
		"name": "Voted",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "voterAddress",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "VoterRegistered",
		"type": "event"
	},
	{
		"stateMutability": "payable",
		"type": "fallback"
	},
	{
		"stateMutability": "payable",
		"type": "receive"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidateCnics",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidateIds",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "endTime",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			}
		],
		"name": "getCandidate",
		"outputs": [
			{
				"components": [
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "voteCount",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "party",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "cnic",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "city",
						"type": "string"
					}
				],
				"internalType": "struct IS.Candidate",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getCandidateCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "candidateID",
				"type": "uint256"
			}
		],
		"name": "getVotes",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getWinner",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "startTime",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "state",
		"outputs": [
			{
				"internalType": "enum IS.ElectionState",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "totalCandidates",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "totalVotersRegistered",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "totalVotesCasted",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "voterAddresses",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];
const NETWORK_CONFIG = {
	chainId: '0xaa36a7', // 11155111 in hex (Sepolia testnet)
	chainName: 'Sepolia',
	nativeCurrency: {
	  name: 'Sepolia ETH',
	  symbol: 'SepoliaETH',
	  decimals: 18,
	},
	rpcUrls: ['https://eth-sepolia.g.alchemy.com/v2/vLE0Q0w94QDJkuQ0jJAxf'],
	blockExplorerUrls: ['https://sepolia.etherscan.io'],
  };

class BlockchainService {
  web3: Web3 | null = null;
  contract: any = null;
  account: string | null = null;
  isConnected: boolean = false;

  async checkMetaMask() {
    if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
      return true;
    }
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }

  async connectWallet() {
    try {
      const isMetaMaskInstalled = await this.checkMetaMask();
      if (!isMetaMaskInstalled) return false;

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      this.account = accounts[0];
      this.web3 = new Web3(window.ethereum);
      this.contract = new this.web3.eth.Contract(CONTRACT_ABI as any, CONTRACT_ADDRESS);
      
      await this.checkNetwork();
      this.isConnected = true;
      return true;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw error;
    }
  }

  async checkNetwork() {
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      
      if (chainId !== NETWORK_CONFIG.chainId) {
        await this.switchNetwork();
      }
    } catch (error) {
      console.error('Error checking network:', error);
      throw error;
    }
  }

  async switchNetwork() {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NETWORK_CONFIG.chainId }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [NETWORK_CONFIG],
          });
        } catch (addError) {
          console.error('Error adding network:', addError);
          throw addError;
        }
      } else {
        console.error('Error switching network:', switchError);
        throw switchError;
      }
    }
  }

  getCurrentAccount() {
    return this.account;
  }

  async getElectionState() {
    if (!this.contract) throw new Error('Contract not initialized');
    const state = await this.contract.methods.state().call();
    return parseInt(state);
  }

  async getElectionStats() {
    if (!this.contract) throw new Error('Contract not initialized');
    
    const [totalCandidates, totalVoters, totalVotes, startTime, endTime] = await Promise.all([
      this.contract.methods.totalCandidates().call(),
      this.contract.methods.totalVotersRegistered().call(),
      this.contract.methods.totalVotesCasted().call(),
      this.contract.methods.startTime().call(),
      this.contract.methods.endTime().call(),
    ]);
    
    return {
      totalCandidates: parseInt(totalCandidates),
      totalVoters: parseInt(totalVoters),
      totalVotes: parseInt(totalVotes),
      startTime: parseInt(startTime),
      endTime: parseInt(endTime),
    };
  }

  async getCandidateCount() {
    if (!this.contract) throw new Error('Contract not initialized');
    const count = await this.contract.methods.getCandidateCount().call();
    return parseInt(count);
  }

  async getCandidate(candidateId: number) {
    if (!this.contract) throw new Error('Contract not initialized');
    
    const candidate = await this.contract.methods.getCandidate(Number(candidateId)).call();
    
    return {
      name: candidate.name,
      id: parseInt(candidate.id),
      voteCount: parseInt(candidate.voteCount),
      party: candidate.party,
      cnic: candidate.cnic.toString(),
      city: candidate.city,
    };
  }

  async getAllCandidates() {
    const candidateCount = await this.getCandidateCount();
    const candidates = [];
    
    for (let i = 1; i <= candidateCount; i++) {
      const candidate = await this.getCandidate(i);
      candidates.push(candidate);
    }
    
    return candidates;
  }

  async vote(candidateId: number, voterCNIC: number) {
    if (!this.contract || !this.account) throw new Error('Wallet not connected');
    
    const tx = await this.contract.methods.vote(
      Number(candidateId),
      Number(voterCNIC)
    ).send({
      from: this.account,
    });
    
    return tx;
  }

  async registerVoter(name: string, cnic: number, city: string) {
    if (!this.contract || !this.account) throw new Error('Wallet not connected');
    
    const tx = await this.contract.methods.registerVoter(
      name,
      Number(cnic),
      city
    ).send({
      from: this.account,
    });
    
    return tx;
  }

  async getWinner() {
    if (!this.contract) throw new Error('Contract not initialized');
    
    const result = await this.contract.methods.getWinner().call();
    const candidateCount = await this.getCandidateCount();
    
    let winnerCandidate = null;
    for (let i = 1; i <= candidateCount; i++) {
      const candidate = await this.getCandidate(i);
      if (candidate.name === result[0]) {
        winnerCandidate = candidate;
        break;
      }
    }
    
    if (!winnerCandidate) return null;
    
    const totalVotes = parseInt(result[1]);
    const percentage = totalVotes > 0 ? ((totalVotes / (await this.getElectionStats()).totalVotes) * 100).toFixed(1) : '0';
    
    return {
      ...winnerCandidate,
      percentage: parseFloat(percentage),
    };
  }

  disconnect() {
    this.web3 = null;
    this.contract = null;
    this.account = null;
    this.isConnected = false;
  }
}

export const blockchainService = new BlockchainService();
