import type {
  BuildCapability,
  ChainCapability,
  ContractSeedingCapability,
  EnvironmentMode,
  FixtureCapability,
  MockServerCapability,
  StateSnapshotCapability,
} from './types.js';

export interface BaseEnvironmentConfig {
  environment: EnvironmentMode;
  extensionPath?: string;
  browserArgs?: string[];
  headless?: boolean;
  slowMo?: number;
}

export interface E2EEnvironmentConfig extends BaseEnvironmentConfig {
  environment: 'e2e';
  defaultChainId?: string;
  ports?: {
    tronNode?: number;
    fixtureServer?: number;
  };
  network?: {
    fullNode?: string;
    solidityNode?: string;
    eventServer?: string;
  };
}

export interface ProdEnvironmentConfig extends BaseEnvironmentConfig {
  environment: 'prod';
  defaultNetwork?: string;
}

export type EnvironmentConfig = E2EEnvironmentConfig | ProdEnvironmentConfig;

export interface WorkflowContext {
  build?: BuildCapability;
  fixture?: FixtureCapability;
  chain?: ChainCapability;
  contractSeeding?: ContractSeedingCapability;
  stateSnapshot?: StateSnapshotCapability;
  mockServer?: MockServerCapability;
  config: EnvironmentConfig;
}
