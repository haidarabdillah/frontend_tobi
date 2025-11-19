// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

interface ITobiV2Router02 {
    function factory() external pure returns (address);
    function WETH() external pure returns (address);

    function addLiquidity(
        address tokenA,
        address tokenB,
        uint amountADesired,
        uint amountBDesired,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint deadline
    ) external returns (uint amountA, uint amountB, uint liquidity);

    function addLiquidityETH(
        address token,
        uint amountTokenDesired,
        uint amountTokenMin,
        uint amountETHMin,
        address to,
        uint deadline
    ) external payable returns (uint amountToken, uint amountETH, uint liquidity);

    function removeLiquidity(
        address tokenA,
        address tokenB,
        uint liquidity,
        uint amountAMin,
        uint amountBMin,
        address to,
        uint deadline
    ) external returns (uint amountA, uint amountB);

    function getAmountsOut(uint amountIn, address[] calldata path)
        external view returns (uint[] memory amounts);
}

interface ITobiSwapFactory {
    function getPair(address tokenA, address tokenB) external view returns (address pair);
}

contract AddLiquidityTest {
    ITobiV2Router02 public immutable router;
    ITobiSwapFactory public immutable factory;

    address public constant TOKEN_A = 0x0fA954e12686001F830f7ECB05D20d8bf4AbA2db;
    address public constant TOKEN_B = 0x7d0214dB9b55a00B2c285d17f5299E3cdd190F78;
    address public constant WBNB = 0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd;

    event LiquidityAdded(
        address indexed tokenA,
        address indexed tokenB,
        uint256 amountA,
        uint256 amountB,
        uint256 liquidity
    );

    event LiquidityAddedETH(
        address indexed token,
        uint256 amountToken,
        uint256 amountETH,
        uint256 liquidity
    );

    constructor(address _router) {
        router = ITobiV2Router02(_router);
        factory = ITobiSwapFactory(router.factory());
    }

    // Add liquidity for TOKEN_A and TOKEN_B pair
    function addLiquidityAB(
        uint256 amountADesired,
        uint256 amountBDesired,
        uint256 amountAMin,
        uint256 amountBMin
    ) external {
        IERC20 tokenA = IERC20(TOKEN_A);
        IERC20 tokenB = IERC20(TOKEN_B);

        // Transfer tokens from user to this contract
        require(
            tokenA.transferFrom(msg.sender, address(this), amountADesired),
            "TOKEN_A transfer failed"
        );
        require(
            tokenB.transferFrom(msg.sender, address(this), amountBDesired),
            "TOKEN_B transfer failed"
        );

        // Approve router to spend tokens
        tokenA.approve(address(router), amountADesired);
        tokenB.approve(address(router), amountBDesired);

        // Add liquidity
        (uint256 amountA, uint256 amountB, uint256 liquidity) = router.addLiquidity(
            TOKEN_A,
            TOKEN_B,
            amountADesired,
            amountBDesired,
            amountAMin,
            amountBMin,
            msg.sender, // LP tokens go to msg.sender
            block.timestamp + 300 // 5 minutes deadline
        );

        // Refund unused tokens
        if (amountADesired > amountA) {
            tokenA.transfer(msg.sender, amountADesired - amountA);
        }
        if (amountBDesired > amountB) {
            tokenB.transfer(msg.sender, amountBDesired - amountB);
        }

        emit LiquidityAdded(TOKEN_A, TOKEN_B, amountA, amountB, liquidity);
    }

    // Add liquidity for TOKEN_A and BNB pair
    function addLiquidityABNB(
        uint256 amountTokenDesired,
        uint256 amountTokenMin,
        uint256 amountETHMin
    ) external payable {
        IERC20 tokenA = IERC20(TOKEN_A);

        // Transfer tokens from user to this contract
        require(
            tokenA.transferFrom(msg.sender, address(this), amountTokenDesired),
            "TOKEN_A transfer failed"
        );

        // Approve router to spend token
        tokenA.approve(address(router), amountTokenDesired);

        // Add liquidity with BNB
        (uint256 amountToken, uint256 amountETH, uint256 liquidity) = router.addLiquidityETH{value: msg.value}(
            TOKEN_A,
            amountTokenDesired,
            amountTokenMin,
            amountETHMin,
            msg.sender, // LP tokens go to msg.sender
            block.timestamp + 300 // 5 minutes deadline
        );

        // Refund unused tokens and BNB
        if (amountTokenDesired > amountToken) {
            tokenA.transfer(msg.sender, amountTokenDesired - amountToken);
        }
        if (msg.value > amountETH) {
            payable(msg.sender).transfer(msg.value - amountETH);
        }

        emit LiquidityAddedETH(TOKEN_A, amountToken, amountETH, liquidity);
    }

    // Add liquidity for TOKEN_B and BNB pair
    function addLiquidityBBNB(
        uint256 amountTokenDesired,
        uint256 amountTokenMin,
        uint256 amountETHMin
    ) external payable {
        IERC20 tokenB = IERC20(TOKEN_B);

        // Transfer tokens from user to this contract
        require(
            tokenB.transferFrom(msg.sender, address(this), amountTokenDesired),
            "TOKEN_B transfer failed"
        );

        // Approve router to spend token
        tokenB.approve(address(router), amountTokenDesired);

        // Add liquidity with BNB
        (uint256 amountToken, uint256 amountETH, uint256 liquidity) = router.addLiquidityETH{value: msg.value}(
            TOKEN_B,
            amountTokenDesired,
            amountTokenMin,
            amountETHMin,
            msg.sender, // LP tokens go to msg.sender
            block.timestamp + 300 // 5 minutes deadline
        );

        // Refund unused tokens and BNB
        if (amountTokenDesired > amountToken) {
            tokenB.transfer(msg.sender, amountTokenDesired - amountToken);
        }
        if (msg.value > amountETH) {
            payable(msg.sender).transfer(msg.value - amountETH);
        }

        emit LiquidityAddedETH(TOKEN_B, amountToken, amountETH, liquidity);
    }

    // Get pair address for two tokens
    function getPairAddress(address tokenA, address tokenB) external view returns (address) {
        return factory.getPair(tokenA, tokenB);
    }

    // Get token balances of this contract
    function getTokenBalances() external view returns (uint256 balanceA, uint256 balanceB, uint256 balanceBNB) {
        balanceA = IERC20(TOKEN_A).balanceOf(address(this));
        balanceB = IERC20(TOKEN_B).balanceOf(address(this));
        balanceBNB = address(this).balance;
    }

    // Emergency withdraw function
    function emergencyWithdraw() external {
        IERC20 tokenA = IERC20(TOKEN_A);
        IERC20 tokenB = IERC20(TOKEN_B);

        uint256 balanceA = tokenA.balanceOf(address(this));
        uint256 balanceB = tokenB.balanceOf(address(this));
        uint256 balanceBNB = address(this).balance;

        if (balanceA > 0) {
            tokenA.transfer(msg.sender, balanceA);
        }
        if (balanceB > 0) {
            tokenB.transfer(msg.sender, balanceB);
        }
        if (balanceBNB > 0) {
            payable(msg.sender).transfer(balanceBNB);
        }
    }

    receive() external payable {}
}