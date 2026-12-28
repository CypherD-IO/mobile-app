import { Alert, Linking } from 'react-native';
import { offerArbitrumFunding } from './offerArbitrumFunding';

jest.mock('react-native', () => ({
  Alert: { alert: jest.fn() },
  Linking: { openURL: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(Linking.openURL).mockResolvedValue(true);
});

it('discloses fees and needs a separate choice before leaving the app', () => {
  offerArbitrumFunding();
  const [, message, buttons] = jest.mocked(Alert.alert).mock.calls[0];
  expect(message).toMatch(/fees/);
  expect(buttons?.[0]).toEqual({ text: 'Cancel', style: 'cancel' });
  expect(Linking.openURL).not.toHaveBeenCalled();
});

it('opens only the selected static URL and handles browser failure', async () => {
  offerArbitrumFunding();
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2];
  buttons?.[1].onPress?.();
  expect(Linking.openURL).toHaveBeenCalledWith(
    'https://www.bitpont.com/swap/arbitrum/eth/usdc/#swap-workspace',
  );
  jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error('Unavailable'));
  buttons?.[2].onPress?.();
  await Promise.resolve();
  expect(Linking.openURL).toHaveBeenLastCalledWith(
    'https://www.bitpont.com/bridge/polygon/usdc/arbitrum/usdc/#bridgeTicket',
  );
  expect(Linking.openURL).toHaveBeenCalledTimes(2);
  expect(Alert.alert).toHaveBeenLastCalledWith(
    'Could not open Bitpont',
    expect.any(String),
  );
});
