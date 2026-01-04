import { app } from './main';
import { config } from './config';

app.listen(config.port, () => {
  console.log(`🚀 API Gateway running on port ${config.port}`);
});
