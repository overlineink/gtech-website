import * as migration_20261225_195158_initial from './20261225_195158_initial';
import * as migration_20261225_204229_admin_env_password from './20261225_204229_admin_env_password';
import * as migration_20261225_212500_sem_estado_suporte from './20261225_212500_sem_estado_suporte';
import * as migration_20261225_230000_so_dados_reais from './20261225_230000_so_dados_reais';

export const migrations = [
  {
    up: migration_20261225_195158_initial.up,
    down: migration_20261225_195158_initial.down,
    name: '20261225_195158_initial',
  },
  {
    up: migration_20261225_204229_admin_env_password.up,
    down: migration_20261225_204229_admin_env_password.down,
    name: '20261225_204229_admin_env_password',
  },
  {
    up: migration_20261225_212500_sem_estado_suporte.up,
    down: migration_20261225_212500_sem_estado_suporte.down,
    name: '20261225_212500_sem_estado_suporte'
  },
  {
    up: migration_20261225_230000_so_dados_reais.up,
    down: migration_20261225_230000_so_dados_reais.down,
    name: '20261225_230000_so_dados_reais',
  },
];
