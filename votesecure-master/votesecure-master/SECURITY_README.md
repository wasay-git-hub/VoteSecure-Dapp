# VoteSecure - Secure Blockchain Voting System

## 🔐 Information Security Features

This project implements a **dual-layer security system** combining **Firebase Firestore** and **Blockchain** to demonstrate key information security principles:

### Security Layers Implemented

#### 1. **Authentication & Authorization**
- MetaMask wallet authentication
- Wallet-to-CNIC mapping
- One wallet = One voter = One vote

#### 2. **Voter Eligibility Verification**
- Pre-registered eligible voters database
- Age verification (18+ years old)
- CNIC validation and format checking
- Name matching with fuzzy logic

#### 3. **Duplicate Prevention**
- Check if CNIC already registered
- Check if wallet already used
- Check if voter already voted
- Prevent double voting at multiple levels

#### 4. **Data Integrity**
- Immutable blockchain records
- Firebase + Blockchain dual storage
- Transaction hash tracking
- Audit trail with timestamps

#### 5. **Access Control**
- Only eligible voters can register
- Only registered voters can vote
- Admin controls for voter approval
- Registration period management

---

## 📊 Database Structure

### Firebase Collection: `eligible_voters`

```typescript
{
  cnic: string,              // Unique ID (format: 12345-1234567-1)
  name: string,              // Full name
  dateOfBirth: string,       // YYYY-MM-DD format
  city: string,              // City name
  isEligible: boolean,       // Can vote or not
  registrationStatus: string, // "pending" | "registered" | "rejected"
  walletAddress: string,     // MetaMask wallet (null until registered)
  blockchainTxHash: string,  // Registration transaction hash
  registeredAt: Timestamp,   // Registration timestamp
  hasVoted: boolean,         // Voted or not
  votedAt: Timestamp,        // Vote timestamp
  voteTxHash: string,        // Vote transaction hash
  candidateVotedFor: number  // Candidate ID
}
```

---

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

Your Firebase configuration is already set in `lib/config/firebase.ts`. Make sure your Firebase project has Firestore enabled.

### 3. Seed Eligible Voters Database

Run the admin script to pre-load 50 eligible voters:

```bash
npm run seed-voters
```

This will create 50 voters with:
- ✅ 90% eligible, 10% not eligible (for testing)
- ✅ 95% age 18+, 5% underage (for age validation testing)
- ✅ Random Pakistani names
- ✅ Valid CNIC format
- ✅ Various cities (Karachi, Lahore, Islamabad, etc.)

### 4. Start Development Server

```bash
npm run dev
```

---

## 🔄 Registration Flow

```
User Input (Name, CNIC, City)
    ↓
[1] Validate CNIC format
    ↓
[2] Check CNIC exists in Firebase
    ↓
[3] Verify age >= 18 years
    ↓
[4] Check eligibility status
    ↓
[5] Check not already registered
    ↓
[6] Verify name matches
    ↓
[7] Check wallet not already used
    ↓
[8] Update Firebase with wallet & status
    ↓
[9] Execute blockchain transaction
    ↓
[10] Store blockchain TX hash
    ↓
✅ Registration Complete
```

---

## 🗳️ Voting Flow

```
User clicks Vote
    ↓
[1] Check wallet connected
    ↓
[2] Check Firebase: hasVoted == false
    ↓
[3] Verify election is active
    ↓
[4] User enters CNIC & selects candidate
    ↓
[5] Execute blockchain vote
    ↓
[6] Update Firebase:
    - hasVoted = true
    - votedAt timestamp
    - voteTxHash
    - candidateVotedFor
    ↓
✅ Vote Recorded (Cannot vote again)
```

---

## 🛡️ Security Validations

### During Registration:
1. ✅ CNIC format validation
2. ✅ CNIC exists in eligible voters DB
3. ✅ Voter is marked eligible
4. ✅ Age is 18 or above
5. ✅ Registration status is "pending"
6. ✅ Name matches database record
7. ✅ Wallet address not already registered
8. ✅ CNIC not already registered

### During Voting:
1. ✅ Wallet is connected
2. ✅ Voter has not already voted (Firebase check)
3. ✅ Election is currently active
4. ✅ CNIC validation
5. ✅ Blockchain transaction success
6. ✅ Firebase vote tracking updated

---

## 📁 Project Structure

```
votesecure/
├── lib/
│   ├── config/
│   │   └── firebase.ts              # Firebase configuration
│   ├── services/
│   │   ├── blockchain.ts            # Web3 blockchain service
│   │   └── firebaseVoter.ts         # Firebase voter validation service
│   └── context/
│       └── BlockchainContext.tsx    # React context with dual validation
├── scripts/
│   └── seedEligibleVoters.ts        # Admin script to seed voters
├── app/
│   ├── page.tsx                     # Main voting interface
│   └── layout.tsx                   # App layout with providers
└── components/                       # UI components
```

---

## 🎯 Information Security Principles Demonstrated

### 1. **Confidentiality**
- Personal data stored securely in Firebase
- Blockchain stores only anonymized transaction data

### 2. **Integrity**
- Immutable blockchain records
- Firebase timestamp tracking
- Transaction hash verification

### 3. **Availability**
- Dual storage (Firebase + Blockchain)
- Fast Firebase queries
- Blockchain as backup/proof

### 4. **Authentication**
- MetaMask wallet authentication
- CNIC-based identity verification

### 5. **Authorization**
- Role-based access (voter vs admin)
- Eligibility-based voting rights

### 6. **Non-repudiation**
- Blockchain transaction hashes
- Timestamped audit trail
- Wallet address tracking

### 7. **Accountability**
- Full audit trail of all actions
- Wallet-to-voter mapping
- Vote timestamps and transaction records

---

## 🧪 Testing Scenarios

### Test Valid Registration:
1. Run `npm run seed-voters`
2. Check Firebase Console for voter list
3. Copy a CNIC from console output
4. Use the name and CNIC to register
5. Connect MetaMask wallet
6. Verify registration success

### Test Invalid Scenarios:
1. **Underage voter**: Use CNIC of voter with age < 18
2. **Duplicate registration**: Try registering same CNIC twice
3. **Wrong name**: Use correct CNIC but wrong name
4. **Duplicate wallet**: Register another voter with same wallet
5. **Double voting**: Try voting twice with same CNIC

---

## 🔧 Troubleshooting

### Firebase Connection Issues:
- Ensure Firestore is enabled in Firebase Console
- Check Firebase config in `lib/config/firebase.ts`
- Verify Firestore rules allow read/write

### Blockchain Issues:
- Ensure MetaMask is installed
- Switch to Polygon Amoy Testnet
- Get test POL from faucet

---

## 📝 Security Best Practices Used

1. ✅ Input validation (CNIC format, name, city)
2. ✅ Database-backed eligibility checking
3. ✅ Age verification
4. ✅ Duplicate prevention at multiple layers
5. ✅ Audit trail with timestamps
6. ✅ Transaction hash tracking
7. ✅ Error handling and user feedback
8. ✅ Loading states to prevent double submission
9. ✅ Wallet-to-identity mapping
10. ✅ Immutable blockchain proof

---

## 👨‍💻 For Information Security Course

This project demonstrates:
- **Access Control**: Only eligible voters can register and vote
- **Authentication**: MetaMask wallet + CNIC verification
- **Authorization**: Role-based permissions
- **Data Integrity**: Blockchain immutability + Firebase tracking
- **Audit Trail**: Complete history of all actions
- **Confidentiality**: Secure data storage
- **Non-repudiation**: Blockchain transaction proof
- **Availability**: Dual storage system

---

## 📞 Support

For issues or questions about the security implementation, check:
1. Firebase Console for database records
2. Browser console for detailed error messages
3. MetaMask for transaction history
4. Polygon Amoy Explorer for blockchain verification
