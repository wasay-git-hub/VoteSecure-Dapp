/**
 * Admin Script to Pre-load 50 Eligible Voters into Firebase
 * Run this script once to populate the database with eligible voters
 * 
 * Usage: node scripts/seedEligibleVoters.js
 * Or add to package.json scripts and run: npm run seed-voters
 */

import { db } from '../lib/config/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface EligibleVoterData {
  cnic: string;
  name: string;
  dateOfBirth: string;
  city: string;
  isEligible: boolean;
  registrationStatus: 'pending' | 'registered' | 'rejected';
  walletAddress: null;
  blockchainTxHash: null;
  registeredAt: null;
  hasVoted: boolean;
  votedAt: null;
  voteTxHash: null;
  candidateVotedFor: null;
}

// Pakistani cities
const cities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala'
];

// Sample Pakistani names
const firstNames = [
  'Muhammad', 'Ali', 'Hassan', 'Ahmed', 'Usman', 'Bilal', 'Hamza', 'Omar',
  'Fatima', 'Ayesha', 'Zainab', 'Maryam', 'Hafsa', 'Amina', 'Sara', 'Hira',
  'Abdullah', 'Ibrahim', 'Yusuf', 'Saad', 'Talha', 'Zain', 'Haris', 'Faizan',
  'Aisha', 'Khadija', 'Sana', 'Noor', 'Alina', 'Hiba', 'Zara', 'Laiba'
];

const lastNames = [
  'Khan', 'Ahmed', 'Ali', 'Shah', 'Hussain', 'Malik', 'Raza', 'Hassan',
  'Iqbal', 'Mahmood', 'Rehman', 'Siddiqui', 'Butt', 'Chaudhry', 'Mirza',
  'Haider', 'Abbas', 'Zaidi', 'Naqvi', 'Kazmi', 'Rizvi', 'Sheikh'
];

/**
 * Generate random CNIC in format: 12345-1234567-1
 */
function generateCNIC(): string {
  const part1 = Math.floor(10000 + Math.random() * 90000); // 5 digits
  const part2 = Math.floor(1000000 + Math.random() * 9000000); // 7 digits
  const part3 = Math.floor(1 + Math.random() * 9); // 1 digit
  return `${part1}-${part2}-${part3}`;
}

/**
 * Generate random date of birth
 * Ages will range from 18 to 80 years old
 */
function generateDateOfBirth(minAge: number = 18, maxAge: number = 80): string {
  const today = new Date();
  const year = today.getFullYear() - (minAge + Math.floor(Math.random() * (maxAge - minAge)));
  const month = Math.floor(1 + Math.random() * 12);
  const day = Math.floor(1 + Math.random() * 28); // Safe day range for all months
  
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Generate 50 eligible voters
 */
function generateEligibleVoters(): EligibleVoterData[] {
  const voters: EligibleVoterData[] = [];
  const usedCNICs = new Set<string>();

  for (let i = 0; i < 50; i++) {
    let cnic: string;
    
    // Ensure unique CNIC
    do {
      cnic = generateCNIC();
    } while (usedCNICs.has(cnic));
    
    usedCNICs.add(cnic);

    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    const city = cities[Math.floor(Math.random() * cities.length)];
    
    // 90% eligible, 10% not eligible for testing
    const isEligible = Math.random() > 0.1;
    
    // Generate age between 18-80, but include some under 18 for testing (5%)
    const includeUnderage = Math.random() < 0.05;
    const dateOfBirth = includeUnderage 
      ? generateDateOfBirth(16, 17) // Under 18 for testing
      : generateDateOfBirth(18, 80); // 18+

    voters.push({
      cnic,
      name,
      dateOfBirth,
      city,
      isEligible,
      registrationStatus: 'pending',
      walletAddress: null,
      blockchainTxHash: null,
      registeredAt: null,
      hasVoted: false,
      votedAt: null,
      voteTxHash: null,
      candidateVotedFor: null,
    });
  }

  return voters;
}

/**
 * Upload voters to Firebase Firestore
 */
async function seedVotersToFirebase() {
  console.log('🌱 Starting to seed eligible voters...\n');

  const voters = generateEligibleVoters();
  let successCount = 0;
  let errorCount = 0;

  for (const voter of voters) {
    try {
      const voterRef = doc(db, 'eligible_voters', voter.cnic);
      await setDoc(voterRef, voter);
      
      console.log(`✅ Added: ${voter.name} (${voter.cnic}) - Age: ${calculateAge(voter.dateOfBirth)} - ${voter.city}`);
      successCount++;
    } catch (error) {
      console.error(`❌ Failed to add voter ${voter.cnic}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Seeding Summary:');
  console.log(`   Total voters: ${voters.length}`);
  console.log(`   ✅ Successfully added: ${successCount}`);
  console.log(`   ❌ Failed: ${errorCount}`);
  console.log(`   🔞 Eligible voters: ${voters.filter(v => v.isEligible).length}`);
  console.log(`   👶 Underage (for testing): ${voters.filter(v => calculateAge(v.dateOfBirth) < 18).length}`);
  console.log('\n✨ Database seeding completed!');
}

/**
 * Calculate age from date of birth
 */
function calculateAge(dateOfBirth: string): number {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

// Run the seeding function
seedVotersToFirebase()
  .then(() => {
    console.log('\n✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
