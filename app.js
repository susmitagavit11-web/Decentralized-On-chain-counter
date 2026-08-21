import React, { useState } from 'react';
import { ethers } from 'ethers';

// ⚠️ Remix se milne wala exact contract address yahan paste karein
const CONTRACT_ADDRESS = "0x30C77F4f7a9cB46565Cdc9B03cfC3367e9CBC3677";

// Exact ABI for Counter Contract
const CONTRACT_ABI = [
  "function count() public view returns (int256)",
  "function increment() public",
  "function decrement() public"
];

function App() {
  const [account, setAccount] = useState("");
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 1. MetaMask Wallet Connect
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        const signer = provider.getSigner();
        const address = await signer.getAddress();
        setAccount(address);
        readCount(provider);
      } catch (error) {
        alert("Wallet connect error: " + error.message);
      }
    } else {
      alert("MetaMask Extension install karein!");
    }
  };

  // 2. Read Current Count from Blockchain
  const readCount = async (provider) => {
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "YOUR_DEPLOYED_CONTRACT_ADDRESS") return;
    try {
      const activeProvider = provider || new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, activeProvider);
      const currentCount = await contract.count();
      setCount(currentCount.toNumber());
    } catch (error) {
      console.error("Read Error:", error);
    }
  };

  // 3. Increment / Decrement Functions
  const changeCount = async (type) => {
    if (!account) {
      alert("Pehle 'Connect MetaMask' button dabaeye!");
      return;
    }
    try {
      setLoading(true);
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      let tx;
      // Strict Function Mapping
      if (type === 'inc') {
        tx = await contract.increment();
      } else if (type === 'dec') {
        tx = await contract.decrement(); // Ensures decrement calls contract.decrement()
      }

      await tx.wait(); // Transaction confirm hone tak wait karta hai
      readCount(provider); // Value update karta hai
    } catch (error) {
      console.error("Transaction Error:", error);
      alert("Transaction fail hui! Solidity code ya address check karein.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial, sans-serif' }}>
      <h2>🔗 EtherCount Web3 DApp</h2>

      <button 
        onClick={connectWallet} 
        style={{ padding: '10px 20px', fontSize: '16px', borderRadius: '5px', cursor: 'pointer' }}
      >
        {account ? `Connected: ${account.substring(0, 6)}...${account.substring(account.length - 4)}` : "Connect MetaMask"}
      </button>

      <hr style={{ width: '50%', margin: '20px auto' }} />

      <h3>Current Value on Blockchain:</h3>
      <h1 style={{ fontSize: '70px', color: '#007bff', margin: '10px 0' }}>{count}</h1>

      <div style={{ margin: '20px' }}>
        <button 
          onClick={() => changeCount('inc')} 
          disabled={loading}
          style={{ padding: '12px 24px', fontSize: '18px', marginRight: '15px', cursor: 'pointer' }}
        >
          ➕ Increment (+1)
        </button>

        <button 
          onClick={() => changeCount('dec')} 
          disabled={loading}
          style={{ padding: '12px 24px', fontSize: '18px', cursor: 'pointer' }}
        >
          ➖ Decrement (-1)
        </button>
      </div>

      {loading && <p style={{ color: '#ff9800', fontWeight: 'bold' }}>⏳ Processing Transaction on Sepolia Blockchain...</p>}

      <br />
      <button 
        onClick={() => readCount()} 
        style={{ padding: '8px 16px', fontSize: '14px', cursor: 'pointer' }}
      >
        🔄 Refresh Value
      </button>
    </div>
  );
}

export default App;