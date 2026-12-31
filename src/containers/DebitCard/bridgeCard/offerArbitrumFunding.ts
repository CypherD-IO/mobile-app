import { isAddress, ZeroAddress } from 'ethers';
import { Alert, Linking } from 'react-native';
import { ConnectionTypes } from '../../../constants/enum';

const fundingRoutes = {
  swap: 'https://www.bitpont.com/swap/arbitrum/eth/usdc/#swap-workspace',
  bnb: 'https://www.bitpont.com/bridge/evm-56/usdc/arbitrum/usdc/#bridgeTicket',
  bridge:
    'https://www.bitpont.com/bridge/polygon/usdc/arbitrum/usdc/#bridgeTicket',
};

export function isFundingAddress(
  address: string,
  connectionType: ConnectionTypes | null,
) {
  // The wallet context can still hold an EVM address during login.
  if (
    !connectionType ||
    connectionType === ConnectionTypes.SOCIAL_LOGIN_SOLANA ||
    !Object.values(ConnectionTypes).includes(connectionType)
  ) {
    return false;
  }

  return (
    /^0x[0-9a-fA-F]{40}$/.test(address) &&
    address !== ZeroAddress &&
    isAddress(address)
  );
}

export function offerArbitrumFunding(isCurrent: () => boolean) {
  if (!isCurrent()) return;

  // A native alert can outlive the account, network or sheet that opened it.
  function openFundingRoute(route: keyof typeof fundingRoutes) {
    if (!isCurrent()) return;
    Linking.openURL(fundingRoutes[route]).catch(() => {
      if (isCurrent()) {
        Alert.alert('Could not open Bitpont', 'Try again or use Copy Address.');
      }
    });
  }

  Alert.alert(
    'Open Bitpont for Arbitrum USDC?',
    'Bitpont may earn fees. Check the receiving wallet, native USDC on Arbitrum One and fees before signing. Keep ETH for gas. Return here to fund your card separately.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Swap ETH on Arbitrum', onPress: () => openFundingRoute('swap') },
      {
        text: 'Bridge USDC',
        onPress: () => {
          if (!isCurrent()) return;
          Alert.alert(
            'Choose your USDC source',
            'Use Binance-Peg USDC on BNB Smart Chain. Keep BNB or POL for source gas.',
            [
              { text: 'Polygon', onPress: () => openFundingRoute('bridge') },
              { text: 'Cancel', style: 'cancel' },
              { text: 'BNB Smart Chain', onPress: () => openFundingRoute('bnb') },
            ],
            { cancelable: true },
          );
        },
      },
    ],
    { cancelable: true },
  );
}
