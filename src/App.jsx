import React, { useState, useEffect } from 'react';
import { BrowserProvider, Contract } from 'ethers';
import { Wallet, Award, CheckCircle, Loader2, Link2, ShieldCheck, Zap } from 'lucide-react';
import './index.css';

const WORKSHOP_NAME = "Advanced Web3 Development";
const NFT_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Random arbitrary contract for demo
const NFT_ABI = [
  "function safeMint(address to) public"
];

function App() {
  const [account, setAccount] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [isMinted, setIsMinted] = useState(false);
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    // Generate a timestamp for the NFT details
    const now = new Date();
    setTimestamp(now.toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }));
    
    // Check if wallet is already connected
    checkConnection();
  }, []);

  const checkAndSwitchNetwork = async (provider) => {
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== 10143) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x279f' }], // Hex for 10143
        });
        return true;
      } catch (switchError) {
        if (switchError.code === 4902) {
          alert("Chain ID 10143 is not added to your wallet. Please add it to continue.");
        } else {
          alert("Failed to switch to the required network. Please switch manually.");
        }
        return false;
      }
    }
    return true;
  };

  const checkConnection = async () => {
    if (window.ethereum) {
      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const networkSwitched = await checkAndSwitchNetwork(provider);
          if (networkSwitched) {
            console.log("Wallet connected:", accounts[0].address);
            setAccount(accounts[0].address);
          }
        }
      } catch (err) {
        console.error("Failed to check wallet connection", err);
      }
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('BridgeKey Wallet or another Web3 wallet is required. Please install it.');
      return;
    }

    setIsConnecting(true);
    try {
      const provider = new BrowserProvider(window.ethereum);
      
      const networkSwitched = await checkAndSwitchNetwork(provider);
      if (!networkSwitched) {
        setIsConnecting(false);
        return;
      }

      // Auto-connect with BridgeKey or standard injected Web3 provider
      const accounts = await provider.send("eth_requestAccounts", []);
      
      if (accounts.length > 0) {
        setAccount(accounts[0]);
      }
    } catch (err) {
      console.error("Error connecting to wallet:", err);
      alert('Failed to connect wallet: ' + err.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const mintNFT = async () => {
    if (!account) return;
    
    setIsMinting(true);
    
    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Instantiate the contract
      const contract = new Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, signer);
      
      // Call the mint function on the smart contract
      // Since it's a 1-click mint with gas fees covered, you'd integrate Biconomy or OpenZeppelin relayers 
      // but for standard web3 without paymasters:
      const tx = await contract.safeMint(account);
      console.log("Transaction sent:", tx.hash);
      
      await tx.wait(); // Wait for confirmation
      console.log("Transaction confirmed!");
      
      setIsMinted(true);
      
    } catch (err) {
      console.error("Minting failed", err);
      alert("Minting failed. Please try again.");
    } finally {
      setIsMinting(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="app-container">
      <h1 className="instruction-title">Step 4: Mint your Workshop NFT</h1>
      
      <div className="mint-card">
        {isMinted && <div className="minted-badge">Minted Successfully</div>}
        
        <div className="nft-visual">
          <div className="nft-visual-inner">
            <Award className="nft-icon" />
            <div className="nft-title">Workshop Participation</div>
          </div>
        </div>

        <div className="nft-details">
          <div className="detail-row">
            <span className="detail-label">Student Wallet</span>
            <span className="detail-value">
              {account ? formatAddress(account) : 'Not Connected'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Workshop Name</span>
            <span className="detail-value">{WORKSHOP_NAME}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Timestamp</span>
            <span className="detail-value">{timestamp}</span>
          </div>
        </div>

        {!account ? (
          <button 
            className="btn btn-primary" 
            onClick={connectWallet}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <Loader2 className="spinner" size={24} />
            ) : (
              <Link2 size={24} />
            )}
            {isConnecting ? 'Connecting...' : 'Connect BridgeKey Wallet'}
          </button>
        ) : !isMinted ? (
          <>
            <button 
              className="btn btn-primary" 
              onClick={mintNFT}
              disabled={isMinting}
            >
              {isMinting ? (
                <Loader2 className="spinner" size={24} />
              ) : (
                <Zap size={24} />
              )}
              {isMinting ? 'Minting NFT...' : '1-Click Mint'}
            </button>
            <div className="faucet-note">
              <ShieldCheck size={16} />
              <span>Minimal gas fee covered via faucet</span>
            </div>
          </>
        ) : (
          <button 
            className="btn btn-secondary" 
            disabled={true}
          >
            <CheckCircle size={24} color="var(--success-color)" />
            NFT Minted
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
