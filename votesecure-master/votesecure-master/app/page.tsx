'use client';

import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import { ElectionStatus } from "@/components/ElectionStatus";
import { Users, UserCheck, LogIn, CheckSquare, BarChart3, Activity } from "lucide-react";
import { useBlockchain } from "@/lib/context/BlockchainContext";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { isConnected, connectWallet, electionState, electionStats, candidates, castVote, registerVoter } = useBlockchain();
  const { toast } = useToast();
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [voteDialogOpen, setVoteDialogOpen] = useState(false);
  const [resultsDialogOpen, setResultsDialogOpen] = useState(false);
  const [turnoutDialogOpen, setTurnoutDialogOpen] = useState(false);
  const [cnic, setCnic] = useState('');
  const [showCandidates, setShowCandidates] = useState(false);
  const [voterData, setVoterData] = useState({ name: '', cnic: '', city: '' });
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegisterClick = async () => {
    if (!isConnected) {
      try {
        await connectWallet();
        toast({
          title: "Wallet Connected",
          description: "MetaMask wallet connected successfully.",
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Connection Failed",
          description: error.message || "Failed to connect wallet.",
        });
      }
    } else {
      setRegisterDialogOpen(true);
    }
  };

  const handleVoteClick = async () => {
    if (!isConnected) {
      toast({
        variant: "destructive",
        title: "Wallet Not Connected",
        description: "Please connect your MetaMask wallet first.",
      });
      return;
    }
    
    if (electionState !== 1) {
      toast({
        variant: "destructive",
        title: "Election Not Active",
        description: electionState === 0 ? "Election has not started yet." : "Election has ended.",
      });
      return;
    }
    
    setVoteDialogOpen(true);
  };

  const handleCnicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cnic.trim()) {
      toast({
        variant: "destructive",
        title: "Invalid CNIC",
        description: "Please enter a valid CNIC number.",
      });
      return;
    }

    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    if (!cnicRegex.test(cnic)) {
      toast({
        variant: "destructive",
        title: "Invalid Format",
        description: "Please enter CNIC in format: 12345-1234567-1",
      });
      return;
    }

    setShowCandidates(true);
  };

  const handleCastVote = async (candidateId: number) => {
    try {
      const cnicNumber = parseInt(cnic.replace(/-/g, ''));
      await castVote(candidateId, cnicNumber, cnic);
      
      toast({
        title: "Vote Cast Successfully",
        description: "Your vote has been recorded on the blockchain.",
      });
      
      setVoteDialogOpen(false);
      setShowCandidates(false);
      setCnic('');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Vote Failed",
        description: error.message || "Failed to cast vote.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(/assets/voting-hero.jpg)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background/90 to-background" />
        
        <div className="relative container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Vote<span className="text-primary">Secure</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Secure, Transparent, Democratic Voting Platform
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Button size="lg" className="gap-2" onClick={handleRegisterClick}>
                <LogIn className="h-5 w-5" />
                {isConnected ? 'Register to Vote' : 'Connect Wallet'}
              </Button>
              <Button size="lg" variant="outline" className="gap-2" onClick={handleVoteClick}>
                <CheckSquare className="h-5 w-5" />
                Cast Your Vote
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Content */}
      <section className="container mx-auto px-4 py-12 space-y-8">
        {/* Election Status */}
        <ElectionStatus 
          status={electionState === 0 ? "upcoming" : electionState === 1 ? "active" : "completed"}
          startDate={electionStats.startTime > 0 ? new Date(electionStats.startTime * 1000).toLocaleDateString() : "TBD"}
          endDate={electionStats.endTime > 0 ? new Date(electionStats.endTime * 1000).toLocaleDateString() : "TBD"}
        />

        {/* Statistics Grid */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Election Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Total Candidates"
              value={electionStats.totalCandidates}
              icon={Users}
              description="Running for office"
            />
            <StatCard
              title="Registered Voters"
              value={electionStats.totalVoters.toLocaleString()}
              icon={UserCheck}
              description="Eligible to vote"
            />
            <StatCard
              title="Votes Cast"
              value={electionStats.totalVotes.toLocaleString()}
              icon={CheckSquare}
              description={electionStats.totalVoters > 0 ? `${((electionStats.totalVotes / electionStats.totalVoters) * 100).toFixed(1)}% turnout` : "No turnout data"}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button 
            variant="default" 
            size="lg" 
            className="h-24 flex flex-col gap-2 hover:scale-105 transition-transform"
            onClick={handleRegisterClick}
          >
            <LogIn className="h-6 w-6" />
            <span>{isConnected ? 'Register' : 'Connect'}</span>
          </Button>
          <Button 
            variant="default" 
            size="lg"
            className="h-24 flex flex-col gap-2 hover:scale-105 transition-transform"
            onClick={handleVoteClick}
          >
            <CheckSquare className="h-6 w-6" />
            <span>Cast Vote</span>
          </Button>
          <Button 
            variant="default" 
            size="lg"
            className="h-24 flex flex-col gap-2 hover:scale-105 transition-transform"
            onClick={() => setResultsDialogOpen(true)}
          >
            <BarChart3 className="h-6 w-6" />
            <span>Check Results</span>
          </Button>
          <Button 
            variant="default" 
            size="lg"
            className="h-24 flex flex-col gap-2 hover:scale-105 transition-transform"
            onClick={() => setTurnoutDialogOpen(true)}
          >
            <Activity className="h-6 w-6" />
            <span>Overall Turnout</span>
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-12 p-8 bg-card rounded-lg border">
          <h3 className="text-xl font-semibold mb-4">About This Election</h3>
          <p className="text-muted-foreground">
            This secure voting platform ensures transparent and democratic elections. 
            Every registered voter has one vote, and all results are verifiable. 
            The system maintains voter privacy while ensuring election integrity.
          </p>
        </div>
      </section>

      {/* Vote Dialog */}
      <Dialog open={voteDialogOpen} onOpenChange={setVoteDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Cast Your Vote</DialogTitle>
            <DialogDescription>
              Enter your CNIC to verify your identity and cast your vote.
            </DialogDescription>
          </DialogHeader>
          
          {!showCandidates ? (
            <form onSubmit={handleCnicSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cnic">CNIC Number</Label>
                <Input
                  id="cnic"
                  placeholder="12345-1234567-1"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">Verify & Continue</Button>
            </form>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold">Select a Candidate:</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {candidates.map((candidate) => (
                  <Button
                    key={candidate.id}
                    variant="outline"
                    className="w-full justify-start text-left h-auto p-4"
                    onClick={() => handleCastVote(candidate.id)}
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold">{candidate.name}</span>
                      <span className="text-sm text-muted-foreground">{candidate.party} - {candidate.city}</span>
                    </div>
                  </Button>
                ))}
              </div>
              <Button variant="ghost" onClick={() => setShowCandidates(false)} className="w-full">
                Back
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Results Dialog */}
      <Dialog open={resultsDialogOpen} onOpenChange={setResultsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Election Results</DialogTitle>
            <DialogDescription>
              {electionState === 2 ? "Final election results" : "Current vote counts"}
            </DialogDescription>
          </DialogHeader>
          
          {electionState === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Election has not started yet</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {candidates.sort((a, b) => b.voteCount - a.voteCount).map((candidate, index) => (
                <div key={candidate.id} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold">{index + 1}. {candidate.name}</h4>
                      <p className="text-sm text-muted-foreground">{candidate.party} - {candidate.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{candidate.voteCount} votes</p>
                      <p className="text-sm text-muted-foreground">
                        {electionStats.totalVotes > 0 ? `${((candidate.voteCount / electionStats.totalVotes) * 100).toFixed(1)}%` : '0%'}
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all" 
                      style={{ width: electionStats.totalVotes > 0 ? `${(candidate.voteCount / electionStats.totalVotes) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Turnout Dialog */}
      <Dialog open={turnoutDialogOpen} onOpenChange={setTurnoutDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Overall Turnout</DialogTitle>
            <DialogDescription>
              Election participation statistics
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-card border rounded-lg">
                <p className="text-sm text-muted-foreground">Total Registered</p>
                <p className="text-2xl font-bold">{electionStats.totalVoters.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-card border rounded-lg">
                <p className="text-sm text-muted-foreground">Votes Cast</p>
                <p className="text-2xl font-bold">{electionStats.totalVotes.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="p-6 bg-primary/10 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-2">Overall Turnout</p>
              <p className="text-4xl font-bold">
                {electionStats.totalVoters > 0 ? `${((electionStats.totalVotes / electionStats.totalVoters) * 100).toFixed(1)}%` : '0%'}
              </p>
            </div>
            
            <div className="space-y-2">
              <p className="font-semibold">Candidate Breakdown:</p>
              {candidates.map((candidate) => (
                <div key={candidate.id} className="flex justify-between items-center p-2 border rounded">
                  <span>{candidate.name}</span>
                  <span className="font-semibold">{candidate.voteCount} votes</span>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Register Dialog */}
      <Dialog open={registerDialogOpen} onOpenChange={setRegisterDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Voter Registration</DialogTitle>
            <DialogDescription>
              Register as a voter with your CNIC and city information.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={async (e) => {
            e.preventDefault();
            
            if (isRegistering) return;
            
            if (!voterData.name.trim() || !voterData.cnic.trim() || !voterData.city.trim()) {
              toast({
                variant: "destructive",
                title: "Invalid Input",
                description: "Please fill in all fields.",
              });
              return;
            }

            const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
            if (!cnicRegex.test(voterData.cnic)) {
              toast({
                variant: "destructive",
                title: "Invalid CNIC Format",
                description: "Please enter CNIC in format: 12345-1234567-1",
              });
              return;
            }

            setIsRegistering(true);
            
            try {
              await registerVoter(voterData.name, voterData.cnic, voterData.city);
              toast({
                title: "Registration Successful",
                description: "You have been registered as a voter successfully.",
              });
              setRegisterDialogOpen(false);
              setVoterData({ name: '', cnic: '', city: '' });
            } catch (error: any) {
              toast({
                variant: "destructive",
                title: "Registration Failed",
                description: error.message || "Failed to register voter.",
              });
            } finally {
              setIsRegistering(false);
            }
          }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="voter-name">Full Name</Label>
              <Input
                id="voter-name"
                placeholder="Enter your full name"
                value={voterData.name}
                onChange={(e) => setVoterData({ ...voterData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="voter-cnic">CNIC</Label>
              <Input
                id="voter-cnic"
                placeholder="12345-1234567-1"
                value={voterData.cnic}
                onChange={(e) => setVoterData({ ...voterData, cnic: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="voter-city">City</Label>
              <Input
                id="voter-city"
                placeholder="Enter your city"
                value={voterData.city}
                onChange={(e) => setVoterData({ ...voterData, city: e.target.value })}
                required
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setRegisterDialogOpen(false);
                  setVoterData({ name: '', cnic: '', city: '' });
                }}
                disabled={isRegistering}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isRegistering}>
                {isRegistering ? "Registering..." : "Register"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
