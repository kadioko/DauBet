function validateEnvironment(networkName) {
  const errors = [];
  const warnings = [];

  console.log(`\n🔍 Validating environment for network: ${networkName}\n`);

  // Check for production networks
  const isProduction = networkName.toLowerCase().includes('mainnet');
  const isTestnet = networkName.toLowerCase().includes('goerli') ||
                    networkName.toLowerCase().includes('testnet');
  const isLocal = networkName === 'localhost' || networkName === 'hardhat';

  if (!isLocal) {
    // Check PRIVATE_KEY
    if (!process.env.PRIVATE_KEY) {
      errors.push('❌ PRIVATE_KEY not set in .env file');
    } else {
      if (process.env.PRIVATE_KEY.startsWith('0x')) {
        warnings.push('⚠️  PRIVATE_KEY should not start with 0x prefix');
      }
      if (process.env.PRIVATE_KEY.length < 64) {
        errors.push('❌ PRIVATE_KEY appears to be invalid (too short)');
      }
    }

    // Check BASESCAN_API_KEY for contract verification
    if (!process.env.BASESCAN_API_KEY) {
      warnings.push('⚠️  BASESCAN_API_KEY not set (contract verification will fail)');
    }

    // Production-specific checks
    if (isProduction) {
      warnings.push('🚨 DEPLOYING TO MAINNET - Double check everything!');

      if (!process.env.BASESCAN_API_KEY) {
        errors.push('❌ BASESCAN_API_KEY required for mainnet deployment');
      }
    }

    // Testnet-specific checks
    if (isTestnet) {
      console.log('ℹ️  Deploying to testnet - make sure you have testnet ETH');
    }
  } else {
    console.log('ℹ️  Local network detected - skipping credential checks');
  }

  // Display results
  if (warnings.length > 0) {
    console.log('Warnings:');
    warnings.forEach(warning => console.log(warning));
    console.log('');
  }

  if (errors.length > 0) {
    console.error('🚨 Environment Validation Failed:\n');
    errors.forEach(err => console.error(err));
    console.error('\nPlease fix the errors above before deploying.\n');
    process.exit(1);
  }

  console.log('✅ Environment validation passed\n');
}

module.exports = { validateEnvironment };
