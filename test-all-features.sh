#!/bin/bash

# TobiSwap DEX - Complete Feature Test Suite
# This script runs all backend tests to verify functionality

echo "🚀 TobiSwap DEX - Complete Test Suite"
echo "======================================================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to run test
run_test() {
    local test_name=$1
    local test_file=$2
    
    echo ""
    echo "======================================================================"
    echo "Running: $test_name"
    echo "======================================================================"
    
    if timeout 30 node "$test_file"; then
        echo -e "${GREEN}✅ $test_name PASSED${NC}"
        ((PASSED++))
    else
        echo -e "${RED}❌ $test_name FAILED${NC}"
        ((FAILED++))
    fi
}

# Run all tests
echo "Starting test suite..."
echo ""

run_test "Router Simple Test" "test-router-simple.js"
run_test "Direct Pair Swap Test" "test-swap-direct-only.js"
run_test "Remove Liquidity Test" "test-remove-liquidity.js"

# Note: Integration test takes longer, run separately if needed
echo ""
echo "======================================================================"
echo "📊 TEST SUMMARY"
echo "======================================================================"
echo -e "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed! TobiSwap DEX is ready!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Please check the output above.${NC}"
    exit 1
fi
