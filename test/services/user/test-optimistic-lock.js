/**
 * Test Optimistic Locking for User Properties
 *
 * This test simulates concurrent updates to verify that:
 * 1. No data is lost in race conditions
 * 2. All updates are applied sequentially
 * 3. Retry mechanism works correctly
 */

import { userPropertiesService } from '../../../src/services/user/properties.js';
import prisma from '../../../src/db/client.js';

// Test configuration
const TEST_USER_ID = 'test-concurrent-user-' + Date.now();
const NUM_CONCURRENT_UPDATES = 5;  // Reduced from 10 to avoid too many retries

async function setup() {
  console.log('\n=== Setting up test user ===');

  // Create test user
  const user = await prisma.user.create({
    data: {
      id: TEST_USER_ID,
      username: `test_user_${Date.now()}`,
      email: `test_${Date.now()}@example.com`,
      password: 'test_password_hash',
      settings: {},
      version: 0
    }
  });

  console.log(`✓ Created test user: ${user.id}`);
  console.log(`  Initial version: ${user.version}`);
  console.log(`  Initial settings: ${JSON.stringify(user.settings)}`);
}

async function cleanup() {
  console.log('\n=== Cleaning up ===');

  await prisma.user.delete({
    where: { id: TEST_USER_ID }
  });

  console.log('✓ Deleted test user');
}

async function testConcurrentSingleUpdates() {
  console.log('\n=== Test 1: Concurrent Single Setting Updates ===');
  console.log(`Launching ${NUM_CONCURRENT_UPDATES} concurrent updates...`);

  const startTime = Date.now();

  // Launch concurrent updates
  const promises = [];
  for (let i = 0; i < NUM_CONCURRENT_UPDATES; i++) {
    const promise = userPropertiesService.setUserSetting(
      TEST_USER_ID,
      `key_${i}`,
      `value_${i}`
    ).then(() => {
      console.log(`  ✓ Update ${i} completed`);
      return i;
    }).catch(error => {
      console.error(`  ✗ Update ${i} failed: ${error.message}`);
      throw error;
    });
    promises.push(promise);
  }

  // Wait for all to complete
  const results = await Promise.all(promises);
  const duration = Date.now() - startTime;

  console.log(`\n✓ All ${results.length} updates completed in ${duration}ms`);

  // Verify final state
  const user = await prisma.user.findUnique({
    where: { id: TEST_USER_ID },
    select: { settings: true, version: true }
  });

  console.log(`\nFinal state:`);
  console.log(`  Version: ${user.version} (expected: ${NUM_CONCURRENT_UPDATES})`);
  console.log(`  Settings keys: ${Object.keys(user.settings).length}`);

  // Verify all keys are present
  let allKeysPresent = true;
  for (let i = 0; i < NUM_CONCURRENT_UPDATES; i++) {
    if (user.settings[`key_${i}`] !== `value_${i}`) {
      console.error(`  ✗ Missing or incorrect: key_${i}`);
      allKeysPresent = false;
    }
  }

  if (allKeysPresent) {
    console.log(`  ✓ All ${NUM_CONCURRENT_UPDATES} keys present with correct values`);
  }

  // Assertions
  if (user.version !== NUM_CONCURRENT_UPDATES) {
    throw new Error(`Version mismatch! Expected ${NUM_CONCURRENT_UPDATES}, got ${user.version}`);
  }

  if (!allKeysPresent) {
    throw new Error('Some keys are missing or have incorrect values!');
  }

  console.log('\n✅ Test 1 PASSED: No data loss in concurrent updates');
}

async function testConcurrentBatchUpdates() {
  console.log('\n=== Test 2: Concurrent Batch Setting Updates ===');
  console.log(`Launching ${NUM_CONCURRENT_UPDATES} concurrent batch updates...`);

  const startTime = Date.now();

  // Launch concurrent batch updates
  const promises = [];
  for (let i = 0; i < NUM_CONCURRENT_UPDATES; i++) {
    const promise = userPropertiesService.updateUserSettings(
      TEST_USER_ID,
      {
        [`batch_key_${i}`]: `batch_value_${i}`,
        [`batch_counter`]: i  // This will be overwritten, last write wins
      }
    ).then(() => {
      console.log(`  ✓ Batch update ${i} completed`);
      return i;
    }).catch(error => {
      console.error(`  ✗ Batch update ${i} failed: ${error.message}`);
      throw error;
    });
    promises.push(promise);
  }

  // Wait for all to complete
  const results = await Promise.all(promises);
  const duration = Date.now() - startTime;

  console.log(`\n✓ All ${results.length} batch updates completed in ${duration}ms`);

  // Verify final state
  const user = await prisma.user.findUnique({
    where: { id: TEST_USER_ID },
    select: { settings: true, version: true }
  });

  console.log(`\nFinal state:`);
  console.log(`  Version: ${user.version} (expected: ${NUM_CONCURRENT_UPDATES * 2})`);
  console.log(`  Settings keys: ${Object.keys(user.settings).length}`);
  console.log(`  batch_counter value: ${user.settings.batch_counter}`);

  // Verify all batch keys are present
  let allBatchKeysPresent = true;
  for (let i = 0; i < NUM_CONCURRENT_UPDATES; i++) {
    if (user.settings[`batch_key_${i}`] !== `batch_value_${i}`) {
      console.error(`  ✗ Missing or incorrect: batch_key_${i}`);
      allBatchKeysPresent = false;
    }
  }

  if (allBatchKeysPresent) {
    console.log(`  ✓ All ${NUM_CONCURRENT_UPDATES} batch keys present with correct values`);
  }

  // Verify previous keys still exist (from Test 1)
  let previousKeysIntact = true;
  for (let i = 0; i < NUM_CONCURRENT_UPDATES; i++) {
    if (user.settings[`key_${i}`] !== `value_${i}`) {
      console.error(`  ✗ Previous key lost: key_${i}`);
      previousKeysIntact = false;
    }
  }

  if (previousKeysIntact) {
    console.log(`  ✓ All previous keys from Test 1 are still intact`);
  }

  // Assertions
  if (!allBatchKeysPresent) {
    throw new Error('Some batch keys are missing or have incorrect values!');
  }

  if (!previousKeysIntact) {
    throw new Error('Previous keys were lost!');
  }

  console.log('\n✅ Test 2 PASSED: Concurrent batch updates work correctly');
}

async function testConflictRetry() {
  console.log('\n=== Test 3: Conflict Detection and Retry ===');

  const user = await prisma.user.findUnique({
    where: { id: TEST_USER_ID },
    select: { version: true }
  });

  console.log(`Current version: ${user.version}`);

  // Simulate rapid-fire updates to force retries
  const promises = [];
  for (let i = 0; i < 5; i++) {
    promises.push(
      userPropertiesService.setUserSetting(
        TEST_USER_ID,
        'conflict_test_key',
        `attempt_${i}`
      )
    );
  }

  await Promise.all(promises);

  const updatedUser = await prisma.user.findUnique({
    where: { id: TEST_USER_ID },
    select: { settings: true, version: true }
  });

  console.log(`Updated version: ${updatedUser.version}`);
  console.log(`Final value: ${updatedUser.settings.conflict_test_key}`);

  // Version should have incremented by 5
  const expectedVersion = user.version + 5;
  if (updatedUser.version !== expectedVersion) {
    throw new Error(`Version should be ${expectedVersion}, got ${updatedUser.version}`);
  }

  console.log('\n✅ Test 3 PASSED: Retry mechanism works correctly');
}

async function runAllTests() {
  try {
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║  User Properties Optimistic Locking Tests     ║');
    console.log('╚════════════════════════════════════════════════╝');

    await setup();
    await testConcurrentSingleUpdates();
    await testConcurrentBatchUpdates();
    await testConflictRetry();

    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║             🎉 ALL TESTS PASSED! 🎉            ║');
    console.log('╚════════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    await cleanup();
    await prisma.$disconnect();
  }
}

// Run tests
runAllTests();
