const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const ContractFactory = await ethers.getContractFactory("LandFractionalizationSystem");
  const contract = await ContractFactory.deploy();
  await contract.deployed();

  console.log("LandFractionalizationSystem deployed to:", contract.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
