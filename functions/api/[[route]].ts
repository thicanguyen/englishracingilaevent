import { Env, handleApiRequest } from './router';

export const onRequest = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  return handleApiRequest(context.request, context.env);
};
