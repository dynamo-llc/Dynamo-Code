// This file is auto-generated â€” do not edit manually.

export interface ExtMethodProvider {
  extMethod(
    method: string,
    params: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
}

import type {
  AddExtensionRequest,
  ArchiveSessionRequest,
  CheckSecretRequest,
  CheckSecretResponse,
  DeleteSessionRequest,
  ExportSessionRequest,
  ExportSessionResponse,
  GetExtensionsRequest,
  GetExtensionsResponse,
  GetProviderDetailsRequest,
  GetProviderDetailsResponse,
  GetProviderModelsRequest,
  GetProviderModelsResponse,
  GetSessionExtensionsRequest,
  GetSessionExtensionsResponse,
  GetToolsRequest,
  GetToolsResponse,
  ImportSessionRequest,
  ImportSessionResponse,
  ListProvidersRequest,
  ListProvidersResponse,
  ReadConfigRequest,
  ReadConfigResponse,
  ReadResourceRequest,
  ReadResourceResponse,
  RemoveConfigRequest,
  RemoveExtensionRequest,
  RemoveSecretRequest,
  UnarchiveSessionRequest,
  UpdateWorkingDirRequest,
  UpsertConfigRequest,
  UpsertSecretRequest,
} from './types.gen.js';
import {
  zCheckSecretResponse,
  zExportSessionResponse,
  zGetExtensionsResponse,
  zGetProviderDetailsResponse,
  zGetProviderModelsResponse,
  zGetSessionExtensionsResponse,
  zGetToolsResponse,
  zImportSessionResponse,
  zListProvidersResponse,
  zReadConfigResponse,
  zReadResourceResponse,
} from './zod.gen.js';

export class dynamoExtClient {
  constructor(private conn: ExtMethodProvider) {}

  async dynamoExtensionsAdd(params: AddExtensionRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/extensions/add", params);
  }

  async dynamoExtensionsRemove(params: RemoveExtensionRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/extensions/remove", params);
  }

  async dynamoTools(params: GetToolsRequest): Promise<GetToolsResponse> {
    const raw = await this.conn.extMethod("_dynamo/tools", params);
    return zGetToolsResponse.parse(raw) as GetToolsResponse;
  }

  async dynamoResourceRead(
    params: ReadResourceRequest,
  ): Promise<ReadResourceResponse> {
    const raw = await this.conn.extMethod("_dynamo/resource/read", params);
    return zReadResourceResponse.parse(raw) as ReadResourceResponse;
  }

  async dynamoWorkingDirUpdate(params: UpdateWorkingDirRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/working_dir/update", params);
  }

  async sessionDelete(params: DeleteSessionRequest): Promise<void> {
    await this.conn.extMethod("session/delete", params);
  }

  async dynamoConfigExtensions(
    params: GetExtensionsRequest,
  ): Promise<GetExtensionsResponse> {
    const raw = await this.conn.extMethod("_dynamo/config/extensions", params);
    return zGetExtensionsResponse.parse(raw) as GetExtensionsResponse;
  }

  async dynamoSessionExtensions(
    params: GetSessionExtensionsRequest,
  ): Promise<GetSessionExtensionsResponse> {
    const raw = await this.conn.extMethod("_dynamo/session/extensions", params);
    return zGetSessionExtensionsResponse.parse(
      raw,
    ) as GetSessionExtensionsResponse;
  }

  async dynamoProvidersList(
    params: ListProvidersRequest,
  ): Promise<ListProvidersResponse> {
    const raw = await this.conn.extMethod("_dynamo/providers/list", params);
    return zListProvidersResponse.parse(raw) as ListProvidersResponse;
  }

  async dynamoProvidersDetails(
    params: GetProviderDetailsRequest,
  ): Promise<GetProviderDetailsResponse> {
    const raw = await this.conn.extMethod("_dynamo/providers/details", params);
    return zGetProviderDetailsResponse.parse(raw) as GetProviderDetailsResponse;
  }

  async dynamoProvidersModels(
    params: GetProviderModelsRequest,
  ): Promise<GetProviderModelsResponse> {
    const raw = await this.conn.extMethod("_dynamo/providers/models", params);
    return zGetProviderModelsResponse.parse(raw) as GetProviderModelsResponse;
  }

  async dynamoConfigRead(
    params: ReadConfigRequest,
  ): Promise<ReadConfigResponse> {
    const raw = await this.conn.extMethod("_dynamo/config/read", params);
    return zReadConfigResponse.parse(raw) as ReadConfigResponse;
  }

  async dynamoConfigUpsert(params: UpsertConfigRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/config/upsert", params);
  }

  async dynamoConfigRemove(params: RemoveConfigRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/config/remove", params);
  }

  async dynamoSecretCheck(
    params: CheckSecretRequest,
  ): Promise<CheckSecretResponse> {
    const raw = await this.conn.extMethod("_dynamo/secret/check", params);
    return zCheckSecretResponse.parse(raw) as CheckSecretResponse;
  }

  async dynamoSecretUpsert(params: UpsertSecretRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/secret/upsert", params);
  }

  async dynamoSecretRemove(params: RemoveSecretRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/secret/remove", params);
  }

  async dynamoSessionExport(
    params: ExportSessionRequest,
  ): Promise<ExportSessionResponse> {
    const raw = await this.conn.extMethod("_dynamo/session/export", params);
    return zExportSessionResponse.parse(raw) as ExportSessionResponse;
  }

  async dynamoSessionImport(
    params: ImportSessionRequest,
  ): Promise<ImportSessionResponse> {
    const raw = await this.conn.extMethod("_dynamo/session/import", params);
    return zImportSessionResponse.parse(raw) as ImportSessionResponse;
  }

  async dynamoSessionArchive(params: ArchiveSessionRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/session/archive", params);
  }

  async dynamoSessionUnarchive(params: UnarchiveSessionRequest): Promise<void> {
    await this.conn.extMethod("_dynamo/session/unarchive", params);
  }
}

