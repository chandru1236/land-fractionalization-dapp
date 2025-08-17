// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract LandFractionalizationSystem {
    
    // Token details
    string public name = "LandToken";
    string public symbol = "LAND";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    
    // Owner and security
    address public owner;
    mapping(address => bool) private _locked;
    
    // Constants
    uint256 public constant UNITS_PER_ACRE = 43560;
    uint256 public TOKEN_PRICE = 1 ether;        // <-- Now variable!
    uint256 public platformFeePercentage = 250;  // 2.5%
    
    // Token mappings
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    mapping(address => mapping(uint256 => uint256)) public userLandHoldings;
    
    // Land parcels
    struct LandParcel {
        uint256 id;
        string location;
        uint256 totalAcres;
        uint256 totalUnits;
        bool isActive;
        string metadataURI;
        uint256 createdAt;
    }
    
    mapping(uint256 => LandParcel) public landParcels;
    uint256 public totalLandParcels;
    
    // Sales
    struct Sale {
        uint256 id;
        address seller;
        uint256 landId;
        uint256 unitsForSale;
        uint256 pricePerUnit;
        bool isActive;
        uint256 timestamp;
    }
    
    mapping(uint256 => Sale) public sales;
    mapping(address => uint256[]) public userSales;
    uint256 public totalSales;
    
    // Events
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event LandTokenized(uint256 indexed landId, string location, uint256 acres, uint256 totalUnits);
    event LandPurchased(address indexed buyer, uint256 indexed landId, uint256 units, uint256 totalCost);
    event LandListed(uint256 indexed saleId, address indexed seller, uint256 indexed landId, uint256 units, uint256 price);
    event LandTraded(uint256 indexed saleId, address indexed buyer, address indexed seller, uint256 units, uint256 totalCost);
    event SaleCancelled(uint256 indexed saleId);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }
    
    modifier nonReentrant() {
        require(!_locked[msg.sender], "ReentrancyGuard: reentrant call");
        _locked[msg.sender] = true;
        _;
        _locked[msg.sender] = false;
    }

    constructor() {
        owner = msg.sender;
    }

    // ===========================================
    // ERC20 TOKEN FUNCTIONS
    // ===========================================
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        
        emit Transfer(from, to, amount);
        return true;
    }
    
    function _mint(address to, uint256 amount) internal {
        balanceOf[to] += amount;
        totalSupply += amount;
        emit Transfer(address(0), to, amount);
    }

    // ===========================================
    // ADMIN FUNCTIONS
    // ===========================================
    
    /** 
     * @dev Admin tokenizes land into fractional units
     */
    function tokenizeLand(
        string memory _location,
        uint256 _acres,
        string memory _metadataURI
    ) external onlyOwner {
        require(_acres > 0, "Acres must be greater than 0");
        require(bytes(_location).length > 0, "Location required");
        
        totalLandParcels++;
        uint256 totalUnits = _acres * UNITS_PER_ACRE;
        
        landParcels[totalLandParcels] = LandParcel({
            id: totalLandParcels,
            location: _location,
            totalAcres: _acres,
            totalUnits: totalUnits,
            isActive: true,
            metadataURI: _metadataURI,
            createdAt: block.timestamp
        });
        
        _mint(owner, totalUnits);
        
        emit LandTokenized(totalLandParcels, _location, _acres, totalUnits);
    }

    /**
     * @dev Admin can update token price
     */
    function setTokenPrice(uint256 _newPrice) external onlyOwner {
        require(_newPrice > 0, "Price must be greater than 0");
        TOKEN_PRICE = _newPrice;
    }
    
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds available");
        payable(owner).transfer(balance);
    }
    
    function setPlatformFee(uint256 _feePercentage) external onlyOwner {
        require(_feePercentage <= 1000, "Fee too high"); // Max 10%
        platformFeePercentage = _feePercentage;
    }
    
    function setLandStatus(uint256 _landId, bool _isActive) external onlyOwner {
        require(_landId > 0 && _landId <= totalLandParcels, "Invalid land ID");
        landParcels[_landId].isActive = _isActive;
    }
    
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        owner = newOwner;
    }

    // ===========================================
    // USER FUNCTIONS - BUY FROM ADMIN
    // ===========================================
    
    /** 
     * @dev Users buy land tokens from admin with ETH
     */
    function buyFromAdmin(uint256 _landId, uint256 _units) external payable nonReentrant {
        require(_landId > 0 && _landId <= totalLandParcels, "Invalid land ID");
        require(_units > 0, "Invalid units");
        
        LandParcel memory land = landParcels[_landId];
        require(land.isActive, "Land not available");
        require(balanceOf[owner] >= _units, "Insufficient supply");
        
        uint256 totalCost = _units * TOKEN_PRICE;
        require(msg.value >= totalCost, "Insufficient payment");
        
        // Calculate platform fee
        uint256 platformFee = (totalCost * platformFeePercentage) / 10000;
        uint256 adminAmount = totalCost - platformFee;
        
        // Transfer tokens
        balanceOf[owner] -= _units;
        balanceOf[msg.sender] += _units;
        userLandHoldings[msg.sender][_landId] += _units;
        
        // Transfer ETH to admin
        payable(owner).transfer(adminAmount);
        
        // Refund excess ETH
        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }
        
        emit Transfer(owner, msg.sender, _units);
        emit LandPurchased(msg.sender, _landId, _units, totalCost);
    }

    // ===========================================
    // USER FUNCTIONS - PEER TO PEER TRADING
    // ===========================================
    
    /** 
     * @dev Users list their land tokens for sale
     */
    function listForSale(uint256 _landId, uint256 _units, uint256 _pricePerUnit) external {
        require(_landId > 0 && _landId <= totalLandParcels, "Invalid land ID");
        require(_units > 0, "Invalid units");
        require(_pricePerUnit > 0, "Invalid price");
        require(balanceOf[msg.sender] >= _units, "Insufficient balance");
        require(userLandHoldings[msg.sender][_landId] >= _units, "Insufficient land tokens");
        
        totalSales++;
        
        sales[totalSales] = Sale({
            id: totalSales,
            seller: msg.sender,
            landId: _landId,
            unitsForSale: _units,
            pricePerUnit: _pricePerUnit,
            isActive: true,
            timestamp: block.timestamp
        });
        
        userSales[msg.sender].push(totalSales);
        
        // Lock tokens in contract
        balanceOf[msg.sender] -= _units;
        balanceOf[address(this)] += _units;
        userLandHoldings[msg.sender][_landId] -= _units;
        
        emit Transfer(msg.sender, address(this), _units);
        emit LandListed(totalSales, msg.sender, _landId, _units, _pricePerUnit);
    }
    
    /** 
     * @dev Users buy from other users
     */
    function buyFromUser(uint256 _saleId, uint256 _units) external payable nonReentrant {
        require(_saleId > 0 && _saleId <= totalSales, "Invalid sale ID");
        require(_units > 0, "Invalid units");
        
        Sale storage sale = sales[_saleId];
        require(sale.isActive, "Sale not active");
        require(sale.seller != msg.sender, "Cannot buy from yourself");
        require(_units <= sale.unitsForSale, "Not enough units");
        
        uint256 totalCost = _units * sale.pricePerUnit;
        require(msg.value >= totalCost, "Insufficient payment");
        
        // Calculate platform fee
        uint256 platformFee = (totalCost * platformFeePercentage) / 10000;
        uint256 sellerAmount = totalCost - platformFee;
        
        // Transfer tokens to buyer
        balanceOf[address(this)] -= _units;
        balanceOf[msg.sender] += _units;
        userLandHoldings[msg.sender][sale.landId] += _units;
        
        // Transfer ETH to seller
        payable(sale.seller).transfer(sellerAmount);
        
        // Update sale
        sale.unitsForSale -= _units;
        if (sale.unitsForSale == 0) {
            sale.isActive = false;
        }
        
        // Refund excess ETH
        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }
        
        emit Transfer(address(this), msg.sender, _units);
        emit LandTraded(_saleId, msg.sender, sale.seller, _units, totalCost);
    }
    
    /** 
     * @dev Cancel a sale listing
     */
    function cancelSale(uint256 _saleId) external {
        require(_saleId > 0 && _saleId <= totalSales, "Invalid sale ID");
        
        Sale storage sale = sales[_saleId];
        require(sale.seller == msg.sender, "Only seller can cancel");
        require(sale.isActive, "Sale not active");
        
        // Return tokens to seller
        balanceOf[address(this)] -= sale.unitsForSale;
        balanceOf[sale.seller] += sale.unitsForSale;
        userLandHoldings[sale.seller][sale.landId] += sale.unitsForSale;
        
        sale.isActive = false;
        
        emit Transfer(address(this), sale.seller, sale.unitsForSale);
        emit SaleCancelled(_saleId);
    }

    // ===========================================
    // VIEW FUNCTIONS
    // ===========================================
    
    function getLandParcel(uint256 _landId) external view returns (LandParcel memory) {
        require(_landId > 0 && _landId <= totalLandParcels, "Invalid land ID");
        return landParcels[_landId];
    }

    function getActiveSales() external view returns (Sale[] memory) {
        uint256 activeCount = 0;
        
        for (uint256 i = 1; i <= totalSales; i++) {
            if (sales[i].isActive) {
                activeCount++;
            }
        }
        
        Sale[] memory activeSales = new Sale[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= totalSales; i++) {
            if (sales[i].isActive) {
                activeSales[index] = sales[i];
                index++;
            }
        }
        
        return activeSales;
    }

    function getSale(uint256 _saleId) external view returns (Sale memory) {
        require(_saleId > 0 && _saleId <= totalSales, "Invalid sale ID");
        return sales[_saleId];
    }

    function getUserLandHoldings(address _user, uint256 _landId) external view returns (uint256) {
        return userLandHoldings[_user][_landId];
    }

    function getUserSales(address _user) external view returns (uint256[] memory) {
        return userSales[_user];
    }

    function getTokenPrice() external view returns (uint256) {
        return TOKEN_PRICE;
    }

    function getPlatformStats() external view returns (
        uint256 totalParcels,
        uint256 totalTokensSupply,
        uint256 totalSalesCount,
        uint256 platformBalance
    ) {
        return (
            totalLandParcels,
            totalSupply,
            totalSales,
            address(this).balance
        );
    }

    // Allow contract to receive ETH
    receive() external payable {}
    fallback() external payable {}
}
