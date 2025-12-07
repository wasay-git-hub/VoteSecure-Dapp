import { db } from '../config/firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

export interface EligibleVoter {
  cnic: string;
  name: string;
  dateOfBirth: string; // YYYY-MM-DD format
  city: string;
  isEligible: boolean;
  registrationStatus: 'pending' | 'registered' | 'rejected';
  walletAddress: string | null;
  blockchainTxHash: string | null;
  registeredAt: Timestamp | null;
  hasVoted: boolean;
  votedAt: Timestamp | null;
  voteTxHash: string | null;
  candidateVotedFor: number | null;
}

interface ValidationResult {
  isValid: boolean;
  message: string;
  voter?: EligibleVoter;
}

class FirebaseVoterService {
  private eligibleVotersCollection = 'eligible_voters';

  /**
   * Calculate age from date of birth
   */
  private calculateAge(dateOfBirth: string): number {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Validate CNIC format
   */
  private validateCNICFormat(cnic: string): boolean {
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    return cnicRegex.test(cnic);
  }

  /**
   * Check if voter is eligible to register
   * Returns detailed validation result
   */
  async validateVoterEligibility(
    cnic: string,
    name: string,
    walletAddress: string
  ): Promise<ValidationResult> {
    try {
      // 1. Validate CNIC format
      if (!this.validateCNICFormat(cnic)) {
        return {
          isValid: false,
          message: 'Invalid CNIC format. Use format: 12345-1234567-1',
        };
      }

      // 2. Check if CNIC exists in eligible voters database
      const voterRef = doc(db, this.eligibleVotersCollection, cnic);
      const voterSnap = await getDoc(voterRef);

      if (!voterSnap.exists()) {
        return {
          isValid: false,
          message: 'CNIC not found in eligible voters database. Please contact election officials.',
        };
      }

      const voter = voterSnap.data() as EligibleVoter;

      // 3. Check if voter is marked as eligible
      if (!voter.isEligible) {
        return {
          isValid: false,
          message: 'You are not eligible to vote. Please contact election officials.',
        };
      }

      // 4. Check age requirement (18+)
      const age = this.calculateAge(voter.dateOfBirth);
      if (age < 18) {
        return {
          isValid: false,
          message: `You must be at least 18 years old to register. Current age: ${age}`,
        };
      }

      // 5. Check if already registered
      if (voter.registrationStatus === 'registered') {
        return {
          isValid: false,
          message: 'This CNIC is already registered. You cannot register twice.',
        };
      }

      // 6. Check if rejected
      if (voter.registrationStatus === 'rejected') {
        return {
          isValid: false,
          message: 'Your registration has been rejected. Please contact election officials.',
        };
      }

      // 7. Verify name matches (case-insensitive, flexible matching)
      const dbName = voter.name.toLowerCase().trim();
      const inputName = name.toLowerCase().trim();
      
      if (dbName !== inputName) {
        // Allow partial match for middle names, etc.
        const dbNameParts = dbName.split(' ');
        const inputNameParts = inputName.split(' ');
        const firstNameMatch = dbNameParts[0] === inputNameParts[0];
        const lastNameMatch = dbNameParts[dbNameParts.length - 1] === inputNameParts[inputNameParts.length - 1];
        
        if (!firstNameMatch || !lastNameMatch) {
          return {
            isValid: false,
            message: `Name mismatch. Expected: ${voter.name}`,
          };
        }
      }

      // 8. Check if wallet address already used by another voter
      const walletQuery = query(
        collection(db, this.eligibleVotersCollection),
        where('walletAddress', '==', walletAddress),
        where('registrationStatus', '==', 'registered')
      );
      
      const walletSnap = await getDocs(walletQuery);
      
      if (!walletSnap.empty) {
        const existingVoter = walletSnap.docs[0].data() as EligibleVoter;
        if (existingVoter.cnic !== cnic) {
          return {
            isValid: false,
            message: 'This wallet address is already registered with another CNIC.',
          };
        }
      }

      // All validations passed
      return {
        isValid: true,
        message: `Eligible voter found. Age: ${age} years. Ready to register.`,
        voter,
      };
    } catch (error: any) {
      console.error('Error validating voter eligibility:', error);
      return {
        isValid: false,
        message: 'Database error. Please try again later.',
      };
    }
  }

  /**
   * Register voter in Firebase after successful validation
   */
  async registerVoter(
    cnic: string,
    walletAddress: string,
    blockchainTxHash: string
  ): Promise<void> {
    try {
      const voterRef = doc(db, this.eligibleVotersCollection, cnic);
      
      await updateDoc(voterRef, {
        walletAddress,
        blockchainTxHash,
        registrationStatus: 'registered',
        registeredAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error registering voter in Firebase:', error);
      throw new Error('Failed to update voter registration in database');
    }
  }

  /**
   * Check if voter has already voted
   */
  async hasVoterVoted(cnic: string): Promise<{ hasVoted: boolean; message: string }> {
    try {
      const voterRef = doc(db, this.eligibleVotersCollection, cnic);
      const voterSnap = await getDoc(voterRef);

      if (!voterSnap.exists()) {
        return {
          hasVoted: false,
          message: 'Voter not found in database',
        };
      }

      const voter = voterSnap.data() as EligibleVoter;

      if (voter.hasVoted) {
        return {
          hasVoted: true,
          message: `You have already voted on ${voter.votedAt?.toDate().toLocaleString()}`,
        };
      }

      return {
        hasVoted: false,
        message: 'You can vote now',
      };
    } catch (error) {
      console.error('Error checking vote status:', error);
      return {
        hasVoted: false,
        message: 'Error checking vote status',
      };
    }
  }

  /**
   * Mark voter as voted after successful blockchain transaction
   */
  async markAsVoted(
    cnic: string,
    candidateId: number,
    voteTxHash: string
  ): Promise<void> {
    try {
      const voterRef = doc(db, this.eligibleVotersCollection, cnic);
      
      await updateDoc(voterRef, {
        hasVoted: true,
        votedAt: serverTimestamp(),
        voteTxHash,
        candidateVotedFor: candidateId,
      });
    } catch (error) {
      console.error('Error marking voter as voted:', error);
      throw new Error('Failed to update vote status in database');
    }
  }

  /**
   * Get voter information by CNIC
   */
  async getVoterByCNIC(cnic: string): Promise<EligibleVoter | null> {
    try {
      const voterRef = doc(db, this.eligibleVotersCollection, cnic);
      const voterSnap = await getDoc(voterRef);

      if (!voterSnap.exists()) {
        return null;
      }

      return voterSnap.data() as EligibleVoter;
    } catch (error) {
      console.error('Error fetching voter:', error);
      return null;
    }
  }

  /**
   * Get voter by wallet address
   */
  async getVoterByWallet(walletAddress: string): Promise<EligibleVoter | null> {
    try {
      const votersQuery = query(
        collection(db, this.eligibleVotersCollection),
        where('walletAddress', '==', walletAddress)
      );
      
      const querySnapshot = await getDocs(votersQuery);
      
      if (querySnapshot.empty) {
        return null;
      }

      return querySnapshot.docs[0].data() as EligibleVoter;
    } catch (error) {
      console.error('Error fetching voter by wallet:', error);
      return null;
    }
  }

  /**
   * Get all registered voters count
   */
  async getRegisteredVotersCount(): Promise<number> {
    try {
      const registeredQuery = query(
        collection(db, this.eligibleVotersCollection),
        where('registrationStatus', '==', 'registered')
      );
      
      const snapshot = await getDocs(registeredQuery);
      return snapshot.size;
    } catch (error) {
      console.error('Error getting registered voters count:', error);
      return 0;
    }
  }

  /**
   * Get total votes cast count
   */
  async getVotesCastCount(): Promise<number> {
    try {
      const votedQuery = query(
        collection(db, this.eligibleVotersCollection),
        where('hasVoted', '==', true)
      );
      
      const snapshot = await getDocs(votedQuery);
      return snapshot.size;
    } catch (error) {
      console.error('Error getting votes cast count:', error);
      return 0;
    }
  }
}

export const firebaseVoterService = new FirebaseVoterService();
