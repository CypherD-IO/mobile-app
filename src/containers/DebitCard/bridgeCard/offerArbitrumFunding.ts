import { Alert, Linking } from 'react-native';

const fundingRoutes = {
  swap: 'https://www.bitpont.com/swap/arbitrum/eth/usdc/#swap-workspace',
  bridge:
    'https://www.bitpont.com/bridge/polygon/usdc/arbitrum/usdc/#bridgeTicket',
};

function openFundingRoute(route: keyof typeof fundingRoutes) {
  Linking.openURL(fundingRoutes[route]).catch(() =>
    Alert.alert('Could not open Bitpont', 'Try again or use Copy Address.'),
  );
}

export function offerArbitrumFunding() {
  Alert.alert(
    'Open Bitpont for Arbitrum USDC?',
    'This external service may earn fees. Verify the wallet address and costs before signing. Return here to fund your card separately.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Swap ETH on Arbitrum', onPress: () => openFundingRoute('swap') },
      {
        text: 'Bridge USDC from Polygon',
        onPress: () => openFundingRoute('bridge'),
      },
    ],
    { cancelable: true },
  );
}
