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

    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);

    function swapTokensForExactTokens(
        uint amountOut,
        uint amountInMax,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);

    function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline)
        external
        payable
        returns (uint[] memory amounts);

    function swapTokensForExactETH(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline)
        external
        returns (uint[] memory amounts);

    function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline)
        external
        returns (uint[] memory amounts);

    function swapETHForExactTokens(uint amountOut, address[] calldata path, address to, uint deadline)
        external
        payable
        returns (uint[] memory amounts);

    function getAmountsOut(uint amountIn, address[] calldata path)
        external view returns (uint[] memory amounts);

    function getAmountsIn(uint amountOut, address[] calldata path)
        external view returns (uint[] memory amounts);
}

contract SwapTest {
    ITobiV2Router02 public immutable router;

    address public constant TOKEN_A = 0x0fA954e12686001F830f7ECB05D20d8bf4AbA2db;
    address public constant TOKEN_B = 0x7d0214dB9b55a00B2c285d17f5299E3cdd190F78;
    address public constant WBNB = 0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd;

    event TokensSwapped(
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 amountOut,
        address indexed user
    );

    constructor(address _router) {
        router = ITobiV2Router02(_router);
    }

    // Swap TOKEN_A for TOKEN_B (exact input)
    function swapAForB(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenA = IERC20(TOKEN_A);

        // Transfer TOKEN_A from user
        require(
            tokenA.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_A transfer failed"
        );

        // Approve router
        tokenA.approve(address(router), amountIn);

        // Setup swap path
        address[] memory path = new address[](2);
        path[0] = TOKEN_A;
        path[1] = TOKEN_B;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForTokens(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_A, TOKEN_B, amounts[0], amounts[1], msg.sender);
    }

    // Swap TOKEN_B for TOKEN_A (exact input)
    function swapBForA(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenB = IERC20(TOKEN_B);

        // Transfer TOKEN_B from user
        require(
            tokenB.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_B transfer failed"
        );

        // Approve router
        tokenB.approve(address(router), amountIn);

        // Setup swap path
        address[] memory path = new address[](2);
        path[0] = TOKEN_B;
        path[1] = TOKEN_A;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForTokens(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_B, TOKEN_A, amounts[0], amounts[1], msg.sender);
    }

    // Buy TOKEN_A with BNB
    function buyTokenAWithBNB(uint256 amountOutMin) external payable {
        // Setup swap path: WBNB -> TOKEN_A
        address[] memory path = new address[](2);
        path[0] = WBNB;
        path[1] = TOKEN_A;

        // Execute swap
        uint[] memory amounts = router.swapExactETHForTokens{value: msg.value}(
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(WBNB, TOKEN_A, amounts[0], amounts[1], msg.sender);
    }

    // Buy TOKEN_B with BNB
    function buyTokenBWithBNB(uint256 amountOutMin) external payable {
        // Setup swap path: WBNB -> TOKEN_B
        address[] memory path = new address[](2);
        path[0] = WBNB;
        path[1] = TOKEN_B;

        // Execute swap
        uint[] memory amounts = router.swapExactETHForTokens{value: msg.value}(
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(WBNB, TOKEN_B, amounts[0], amounts[1], msg.sender);
    }

    // Sell TOKEN_A for BNB
    function sellTokenAForBNB(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenA = IERC20(TOKEN_A);

        // Transfer TOKEN_A from user
        require(
            tokenA.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_A transfer failed"
        );

        // Approve router
        tokenA.approve(address(router), amountIn);

        // Setup swap path: TOKEN_A -> WBNB
        address[] memory path = new address[](2);
        path[0] = TOKEN_A;
        path[1] = WBNB;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForETH(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_A, WBNB, amounts[0], amounts[1], msg.sender);
    }

    // Sell TOKEN_B for BNB
    function sellTokenBForBNB(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenB = IERC20(TOKEN_B);

        // Transfer TOKEN_B from user
        require(
            tokenB.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_B transfer failed"
        );

        // Approve router
        tokenB.approve(address(router), amountIn);

        // Setup swap path: TOKEN_B -> WBNB
        address[] memory path = new address[](2);
        path[0] = TOKEN_B;
        path[1] = WBNB;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForETH(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_B, WBNB, amounts[0], amounts[1], msg.sender);
    }

    // Buy TOKEN_A with TOKEN_B through BNB (multi-hop)
    function buyTokenAWithTokenBViaBNB(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenB = IERC20(TOKEN_B);

        // Transfer TOKEN_B from user
        require(
            tokenB.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_B transfer failed"
        );

        // Approve router
        tokenB.approve(address(router), amountIn);

        // Setup swap path: TOKEN_B -> WBNB -> TOKEN_A
        address[] memory path = new address[](3);
        path[0] = TOKEN_B;
        path[1] = WBNB;
        path[2] = TOKEN_A;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForTokens(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_B, TOKEN_A, amounts[0], amounts[2], msg.sender);
    }

    // Buy TOKEN_B with TOKEN_A through BNB (multi-hop)
    function buyTokenBWithTokenAViaBNB(uint256 amountIn, uint256 amountOutMin) external {
        IERC20 tokenA = IERC20(TOKEN_A);

        // Transfer TOKEN_A from user
        require(
            tokenA.transferFrom(msg.sender, address(this), amountIn),
            "TOKEN_A transfer failed"
        );

        // Approve router
        tokenA.approve(address(router), amountIn);

        // Setup swap path: TOKEN_A -> WBNB -> TOKEN_B
        address[] memory path = new address[](3);
        path[0] = TOKEN_A;
        path[1] = WBNB;
        path[2] = TOKEN_B;

        // Execute swap
        uint[] memory amounts = router.swapExactTokensForTokens(
            amountIn,
            amountOutMin,
            path,
            msg.sender,
            block.timestamp + 300
        );

        emit TokensSwapped(TOKEN_A, TOKEN_B, amounts[0], amounts[2], msg.sender);
    }

    // Get expected output amount for swap
    function getAmountsOut(uint256 amountIn, address[] memory path)
        external
        view
        returns (uint[] memory amounts)
    {
        return router.getAmountsOut(amountIn, path);
    }

    // Get required input amount for exact output
    function getAmountsIn(uint256 amountOut, address[] memory path)
        external
        view
        returns (uint[] memory amounts)
    {
        return router.getAmountsIn(amountOut, path);
    }

    // Get quote for TOKEN_A to TOKEN_B swap
    function getTokenAToTokenBQuote(uint256 amountIn) external view returns (uint256 amountOut) {
        address[] memory path = new address[](2);
        path[0] = TOKEN_A;
        path[1] = TOKEN_B;

        uint[] memory amounts = router.getAmountsOut(amountIn, path);
        return amounts[1];
    }

    // Get quote for TOKEN_B to TOKEN_A swap
    function getTokenBToTokenAQuote(uint256 amountIn) external view returns (uint256 amountOut) {
        address[] memory path = new address[](2);
        path[0] = TOKEN_B;
        path[1] = TOKEN_A;

        uint[] memory amounts = router.getAmountsOut(amountIn, path);
        return amounts[1];
    }

    // Get quote for BNB to TOKEN_A swap
    function getBNBToTokenAQuote(uint256 amountIn) external view returns (uint256 amountOut) {
        address[] memory path = new address[](2);
        path[0] = WBNB;
        path[1] = TOKEN_A;

        uint[] memory amounts = router.getAmountsOut(amountIn, path);
        return amounts[1];
    }

    // Get quote for BNB to TOKEN_B swap
    function getBNBToTokenBQuote(uint256 amountIn) external view returns (uint256 amountOut) {
        address[] memory path = new address[](2);
        path[0] = WBNB;
        path[1] = TOKEN_B;

        uint[] memory amounts = router.getAmountsOut(amountIn, path);
        return amounts[1];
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