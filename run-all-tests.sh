#!/bin/bash

# Script untuk menjalankan semua test swap
# Usage: ./run-all-tests.sh [test-name]

echo "🚀 TobiSwap Test Runner"
echo "======================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to run test
run_test() {
    local test_file=$1
    local test_name=$2
    
    echo -e "${YELLOW}Running: ${test_name}${NC}"
    echo "----------------------------------------"
    
    if node "$test_file"; then
        echo -e "${GREEN}✓ ${test_name} completed${NC}"
        return 0
    else
        echo -e "${RED}✗ ${test_name} failed${NC}"
        return 1
    fi
}

# Check if specific test is requested
if [ ! -z "$1" ]; then
    case $1 in
        scenarios|scenario)
            run_test "test-swap-scenarios.js" "Swap Scenarios"
            ;;
        edge|edge-cases)
            run_test "test-swap-edge-cases.js" "Edge Cases"
            ;;
        performance|perf)
            run_test "test-swap-performance.js" "Performance Tests"
            ;;
        integration|int)
            run_test "test-swap-integration.js" "Integration Tests"
            ;;
        *)
            echo -e "${RED}Unknown test: $1${NC}"
            echo "Available tests: scenarios, edge-cases, performance, integration"
            exit 1
            ;;
    esac
    exit $?
fi

# Run all tests
echo "Running all tests..."
echo ""

passed=0
failed=0

# Test 1: Scenarios
if run_test "test-swap-scenarios.js" "Swap Scenarios"; then
    ((passed++))
else
    ((failed++))
fi
echo ""
sleep 2

# Test 2: Edge Cases
if run_test "test-swap-edge-cases.js" "Edge Cases"; then
    ((passed++))
else
    ((failed++))
fi
echo ""
sleep 2

# Test 3: Performance
if run_test "test-swap-performance.js" "Performance Tests"; then
    ((passed++))
else
    ((failed++))
fi
echo ""
sleep 2

# Test 4: Integration
if run_test "test-swap-integration.js" "Integration Tests"; then
    ((passed++))
else
    ((failed++))
fi
echo ""

# Summary
echo "========================================"
echo "TEST SUMMARY"
echo "========================================"
echo -e "Passed: ${GREEN}${passed}${NC}"
echo -e "Failed: ${RED}${failed}${NC}"
echo "Total: $((passed + failed))"
echo ""

if [ $failed -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
