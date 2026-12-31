import { Alert, Linking } from 'react-native';
import { ConnectionTypes } from '../../../constants/enum';
import { isFundingAddress, offerArbitrumFunding } from './offerArbitrumFunding';

jest.mock('react-native', () => ({
  Alert: { alert: jest.fn() },
  Linking: { openURL: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(Linking.openURL).mockResolvedValue(true);
});

it('discloses fees and needs a separate choice before leaving the app', () => {
  offerArbitrumFunding(() => true);
  const [, message, buttons] = jest.mocked(Alert.alert).mock.calls[0];
  expect(message).toMatch(/fees/);
  expect(buttons?.[0]).toEqual({ text: 'Cancel', style: 'cancel' });
  expect(Linking.openURL).not.toHaveBeenCalled();
});

it('opens only the selected static URL and handles browser failure', async () => {
  offerArbitrumFunding(() => true);
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2];
  buttons?.[1].onPress?.();
  expect(Linking.openURL).toHaveBeenCalledWith(
    'https://www.bitpont.com/swap/arbitrum/eth/usdc/#swap-workspace',
  );
  jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error('Unavailable'));
  buttons?.[2].onPress?.();
  jest.mocked(Alert.alert).mock.calls[1][2]?.[0].onPress?.();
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

it('requires a valid non-zero EVM receiving address', () => {
  const connection = ConnectionTypes.SEED_PHRASE;
  expect(isFundingAddress('0x' + '1'.repeat(40), connection)).toBe(true);
  for (const address of [
    '',
    '0x1234',
    '0x' + 'z'.repeat(40),
    '0x' + '0'.repeat(40),
  ]) {
    expect(isFundingAddress(address, connection)).toBe(false);
  }
});

it('waits for a known EVM-capable connection before offering funding', () => {
  const address = '0x' + '1'.repeat(40);
  expect(isFundingAddress(address, null)).toBe(false);
  expect(isFundingAddress(address, ConnectionTypes.SOCIAL_LOGIN_SOLANA)).toBe(
    false,
  );
  expect(isFundingAddress(address, ConnectionTypes.SOCIAL_LOGIN_EVM)).toBe(
    true,
  );
  expect(isFundingAddress(address, ConnectionTypes.WALLET_CONNECT)).toBe(true);
});

it('does not open a stale chooser or follow its links after a wallet change', () => {
  let current = false;
  offerArbitrumFunding(() => current);
  expect(Alert.alert).not.toHaveBeenCalled();
  current = true;
  offerArbitrumFunding(() => current);
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2];
  current = false;
  buttons?.[1].onPress?.();
  buttons?.[2].onPress?.();
  expect(Linking.openURL).not.toHaveBeenCalled();
});

it('ignores a browser failure once the wallet or sheet changes', async () => {
  let current = true;
  offerArbitrumFunding(() => current);
  jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error('Unavailable'));
  jest.mocked(Alert.alert).mock.calls[0][2]?.[2].onPress?.();
  jest.mocked(Alert.alert).mock.calls[1][2]?.[2].onPress?.();
  current = false;
  await Promise.resolve();
  expect(Linking.openURL).toHaveBeenCalledTimes(1);
  expect(Alert.alert).toHaveBeenCalledTimes(2);
});
