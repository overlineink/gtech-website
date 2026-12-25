import * as migration_20261225_195158_initial from './20261225_195158_initial';
import * as migration_20261225_212500_sem_estado_suporte from './20261225_212500_sem_estado_suporte';

export const migrations = [
  {
    up: migration_20261225_195158_initial.up,
    down: migration_20261225_195158_initial.down,
    name: '20261225_195158_initial'
  },
  {
    up: migration_20261225_212500_sem_estado_suporte.up,
    down: migration_20261225_212500_sem_estado_suporte.down,
    name: '20261225_212500_sem_estado_suporte'
  },
];
