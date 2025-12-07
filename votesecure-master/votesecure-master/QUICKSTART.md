# Quick Start Guide - Secure Voting System

## 🎯 Setup Steps (5 Minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Seed Eligible Voters Database
```bash
npm run seed-voters
```

**What this does:**
- Creates 50 eligible voters in Firebase Firestore
- Generates realistic Pakistani names, CNICs, cities
- Sets proper age ranges (18-80 years old)
- Includes test cases (underage voters, ineligible voters)

**Expected Output:**
```
🌱 Starting to seed eligible voters...

✅ Added: Muhammad Khan (42315-1234567-1) - Age: 25 - Karachi
✅ Added: Fatima Ahmed (53421-7654321-2) - Age: 32 - Lahore
...

📊 Seeding Summary:
   Total voters: 50
   ✅ Successfully added: 50
   ❌ Failed: 0
   🔞 Eligible voters: 45
   👶 Underage (for testing): 2

✨ Database seeding completed!
```

### Step 3: Start Development Server
```bash
npm run dev
```

Visit: http://localhost:3000

---

## 🧪 Testing the System

### Test 1: Valid Registration ✅

1. After seeding, check your terminal output for a voter's details
2. Copy a CNIC (example: `42315-1234567-1`)
3. Copy the corresponding name (example: `Muhammad Khan`)
4. On the website:
   - Click "Register as Voter"
   - Connect MetaMask wallet
   - Enter the **exact name** from database
   - Enter the **CNIC**
   - Enter any **city** (doesn't need to match for registration)
   - Click "Register"
5. Wait for blockchain transaction
6. ✅ Success! You'll see "Registration Successful"

### Test 2: Age Validation ❌

1. Find an underage voter from seed output (Age < 18)
2. Try to register with their CNIC
3. ❌ Expected: "You must be at least 18 years old to register"

### Test 3: Duplicate Registration ❌

1. Register a voter successfully
2. Try to register the same CNIC again
3. ❌ Expected: "This CNIC is already registered"

### Test 4: Wrong Name ❌

1. Use a valid CNIC
2. Enter a different name than in database
3. ❌ Expected: "Name mismatch. Expected: [correct name]"

### Test 5: Duplicate Wallet ❌

1. Register voter A with wallet X
2. Try to register voter B with the same wallet X
3. ❌ Expected: "This wallet address is already registered"

### Test 6: Invalid CNIC Format ❌

1. Enter CNIC in wrong format (e.g., "12345")
2. ❌ Expected: "Invalid CNIC format. Use format: 12345-1234567-1"

### Test 7: CNIC Not in Database ❌

1. Enter a random CNIC (e.g., "99999-9999999-9")
2. ❌ Expected: "CNIC not found in eligible voters database"

### Test 8: Successful Voting ✅

1. Register successfully first
2. Wait for admin to start election
3. Click "Cast Your Vote"
4. Enter your registered CNIC
5. Select a candidate
6. Confirm MetaMask transaction
7. ✅ Success! Vote recorded

### Test 9: Double Voting Prevention ❌

1. Vote successfully
2. Try to vote again with same CNIC
3. ❌ Expected: "You have already voted on [timestamp]"

---

## 📋 Sample Voter Data (After Seeding)

You'll get voters like:

| CNIC | Name | Age | City | Status |
|------|------|-----|------|--------|
| 42315-1234567-1 | Muhammad Khan | 25 | Karachi | Eligible ✅ |
| 53421-7654321-2 | Fatima Ahmed | 32 | Lahore | Eligible ✅ |
| 61234-5678901-3 | Ali Hassan | 17 | Islamabad | Underage ❌ |
| 72345-6789012-4 | Ayesha Malik | 28 | Rawalpindi | Eligible ✅ |

---

## 🔍 Checking Firebase Database

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `orientation-25`
3. Click **Firestore Database**
4. Look for collection: `eligible_voters`
5. You'll see 50 documents (one per voter)
6. Click any document to see details

---

## 🎓 Security Features Demonstrated

### 1. Pre-Registration Database ✅
- Only voters in database can register
- Admin controls who is eligible

### 2. Age Verification ✅
- Automatic calculation from date of birth
- Enforces 18+ age requirement

### 3. Duplicate Prevention ✅
- One CNIC = One registration
- One wallet = One voter
- One voter = One vote

### 4. Name Verification ✅
- Name must match database record
- Prevents impersonation

### 5. Audit Trail ✅
- Tracks registration timestamp
- Tracks vote timestamp
- Stores blockchain transaction hashes

### 6. Vote Tracking ✅
- Prevents double voting
- Links vote to specific candidate
- Immutable blockchain proof

---

## 🚨 Common Issues & Solutions

### Issue: "Firebase not initialized"
**Solution:** Make sure Firebase config is correct in `lib/config/firebase.ts`

### Issue: "Seed script fails"
**Solution:** 
```bash
# Install tsx if not installed
npm install -D tsx

# Run seed script
npm run seed-voters
```

### Issue: "MetaMask not connecting"
**Solution:** 
- Install MetaMask browser extension
- Switch to Polygon Amoy Testnet
- Get test POL from faucet

### Issue: "Transaction failed"
**Solution:**
- Ensure you have test POL in wallet
- Check you're on correct network (Polygon Amoy)
- Wait a few seconds and try again

---

## 📊 Firebase Collections Structure

```
eligible_voters/
├── 42315-1234567-1/          (Document ID = CNIC)
│   ├── cnic: "42315-1234567-1"
│   ├── name: "Muhammad Khan"
│   ├── dateOfBirth: "1999-03-15"
│   ├── city: "Karachi"
│   ├── isEligible: true
│   ├── registrationStatus: "pending"
│   ├── walletAddress: null
│   ├── blockchainTxHash: null
│   ├── registeredAt: null
│   ├── hasVoted: false
│   ├── votedAt: null
│   ├── voteTxHash: null
│   └── candidateVotedFor: null
│
└── 53421-7654321-2/          (Another voter)
    └── ...
```

---

## 🎯 Information Security Course - Key Points

**What this project demonstrates:**

1. **Authentication** - Wallet-based identity
2. **Authorization** - Eligibility-based access
3. **Integrity** - Blockchain immutability
4. **Confidentiality** - Secure data storage
5. **Non-repudiation** - Transaction proof
6. **Availability** - Dual storage (Firebase + Blockchain)
7. **Accountability** - Complete audit trail

**Security Layers:**
- Layer 1: Firebase validation (fast, detailed checks)
- Layer 2: Blockchain execution (slow, immutable proof)
- Layer 3: UI prevention (user experience)

---

## ✨ That's It!

Your secure voting system is ready. The system now:
- ✅ Validates voter eligibility from database
- ✅ Prevents underage registration
- ✅ Prevents duplicate registration
- ✅ Prevents double voting
- ✅ Tracks all actions with timestamps
- ✅ Stores immutable proof on blockchain

**Next Steps:**
1. Run `npm run seed-voters`
2. Start the app with `npm run dev`
3. Test the security validations
4. Check Firebase Console to see data
5. Present to your Information Security course! 🎓
