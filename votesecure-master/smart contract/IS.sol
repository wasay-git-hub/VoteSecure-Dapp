// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract IS {

    struct Candidate{
        string name;
        uint id;
        uint voteCount;
        string party;
        uint cnic;
        string city;
    }

    struct Voter{
        bool hasVoted;
        string votedTo;
        bool isRegistered;
        string name;
        uint cnic;
        string city;
    }

    mapping (uint=>Candidate) candidate_mapping;
    mapping (address=>Voter) voter_mapping;

    address committeeHead;
    uint public totalCandidates;
    uint public totalVotesCasted;
    uint public totalVotersRegistered;
    uint public startTime;
    uint public endTime;


    address[] public voterAddresses;
    uint[] public candidateIds;
    uint[] public candidateCnics;

    modifier onlyHead(){
        require(msg.sender == committeeHead, "Access denied: Only the Election Committee Head can perform this action.");
        _;
    }
    modifier onlyDuringVoting(){
        require(state == ElectionState.ongoing, "Invalid action: This action can be performed only during voting");
        _;
    }
    modifier onlyBeforeVoting(){
        require(state == ElectionState.notStarted, "Invalid action: This action can be performed only before voting");
        _;
    }
    modifier onlyAfterVoting(){
        require(state == ElectionState.ended, "Invalid action:This action can be performed only after voting.");
        _;
    }
    modifier validCNIC(uint cnic){
        require(cnic >= 1000000000000 && cnic <= 9999999999999, "Invalid CNIC: CNIC must be 13 digits.");
        _;
    }

    event CandidateAdded(string name, uint id);
    event VoterRegistered(address voterAddress, string name);
    event Voted(address indexed voter, uint indexed candidateId);
    event ElectionStarted(uint total_candidates);
    event ElectionEnded(string winnerName, uint totalVotes);

    enum ElectionState{notStarted, ongoing, ended}
    ElectionState public state;

    constructor(){
        committeeHead = msg.sender;
        state = ElectionState.notStarted;
        totalCandidates = 0;
        totalVotesCasted = 0;
        totalVotersRegistered = 0;
    }

    function startElection() public onlyHead onlyBeforeVoting{
        require(totalCandidates > 0, "Cannot start election: No candidates have been registered yet.");
        state = ElectionState.ongoing;
        startTime = block.timestamp;
        endTime = block.timestamp + 2 days; // election lasts 2 days
        emit ElectionStarted(totalCandidates);
    }

    function endElection() public onlyHead onlyDuringVoting{
        state = ElectionState.ended;
        require(block.timestamp >= endTime, "Election period has not yet ended.");
        (string memory winnerName, uint totalVotes) = getWinner();
        emit ElectionEnded(winnerName, totalVotes);
    }

    function addCandidate(string memory name, string memory party, uint cnic, string memory city) public onlyHead onlyBeforeVoting validCNIC(cnic){

        require(bytes(name).length > 0, "Candidate registration failed: Name cannot be empty.");
        require(bytes(party).length > 0, "Candidate registration failed: Party name cannot be empty.");

        for(uint i=0; i<candidateCnics.length; i++) {
            if(candidateCnics[i] == cnic) {
                revert("Candidate with this CNIC already exists.");
            }
        }
        totalCandidates++;
        candidate_mapping[totalCandidates] = Candidate(name, totalCandidates, 0, party, cnic, city);
        candidateIds.push(totalCandidates);
        candidateCnics.push(cnic);
        emit CandidateAdded(name, totalCandidates);
    }

    function getCandidate(uint id) public view returns (Candidate memory){
        return candidate_mapping[id];
    }

    // function calculateAge(uint dob) internal view returns (uint) {
    // require(dob > 0, "Invalid date of birth.");
    // require(dob <= block.timestamp, "Date of birth cannot be in the future.");
    // uint age = (block.timestamp - dob) / 31556926; // seconds in a year
    // return age;
    // }

    function registerVoter(
    string memory name,
    uint cnic,
    string memory city
    ) public onlyBeforeVoting validCNIC(cnic) {
        require(!voter_mapping[msg.sender].isRegistered, "Already registered.");
        require(bytes(name).length > 0, "Name cannot be empty.");

        // uint age = calculateAge(dob);
        // require(age >= 18, "Voter registration failed: Must be 18 or older.");

        voter_mapping[msg.sender] = Voter(false, "", true, name, cnic, city);
        voterAddresses.push(msg.sender);
        totalVotersRegistered++;

        emit VoterRegistered(msg.sender, name);
    }

    function vote(uint candidateID, uint voterCNIC) public onlyDuringVoting{

        Voter storage voter = voter_mapping[msg.sender];
        require(voter.isRegistered, "Voting failed: You are not a registered voter.");
        require(!voter.hasVoted, "Voting failed: You have already voted.");
        require(voter.cnic == voterCNIC, "Voting failed: CNIC does not match your registered record.");
        require(candidateID > 0 && candidateID <= totalCandidates, "Voting failed: No candidate against this Candidate ID.");
        require(block.timestamp <= endTime, "Voting period has ended.");
        require(
            keccak256(bytes(voter_mapping[msg.sender].city)) == keccak256(bytes(candidate_mapping[candidateID].city)),
            "Voter and candidate must belong to the same city."
        );

        voter_mapping[msg.sender].hasVoted = true;
        voter_mapping[msg.sender].votedTo = candidate_mapping[candidateID].name;
        candidate_mapping[candidateID].voteCount++;
        totalVotesCasted++;

        emit Voted(msg.sender, candidateID);
    }

    function getCandidateCount() public view returns (uint){
        return totalCandidates;
    }

    function getVotes(uint candidateID) public view returns (uint){
        return candidate_mapping[candidateID].voteCount;
    }

    function getWinner() public view onlyAfterVoting returns (string memory, uint){
        require(totalCandidates > 0, "Cannot determine winner: No candidates registered.");

        uint highestVotes = 0;
        uint winnerID = 0;

        for(uint i=1; i<=totalCandidates; i++){
            if(candidate_mapping[i].voteCount > highestVotes){
                highestVotes = candidate_mapping[i].voteCount;
                winnerID = i;
            }
        }
        
        return (candidate_mapping[winnerID].name, highestVotes);
    } 

function reset() public onlyHead {
    require(state == ElectionState.ended, "Reset failed: Election must end before resetting.");

    // Reset state
    state = ElectionState.notStarted;

    // Delete all candidates
    for (uint i = 1; i <= totalCandidates; i++) {
        delete candidate_mapping[i];
    }

    // Delete all voters
    for (uint i = 0; i < voterAddresses.length; i++) {
        delete voter_mapping[voterAddresses[i]];
    }

    // Reset counters
    totalCandidates = 0;
    totalVotesCasted = 0;
    totalVotersRegistered = 0;

    // Reset timestamps
    startTime = 0;
    endTime = 0;

    // Clear arrays
    delete voterAddresses;
    delete candidateIds;
    delete candidateCnics;
}


    fallback() external payable {
    revert("This contract does not accept Ether.");
    }

    receive() external payable {
    revert("This contract does not accept Ether.");
    }
}