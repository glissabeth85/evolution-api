import {
  DeleteProductsDto,
  getCatalogDto,
  getCollectionsDto,
  OrderDetailsDto,
  ProductDto,
  UpdateProductDto,
} from '@api/dto/business.dto';
import { InstanceDto } from '@api/dto/instance.dto';
import { WAMonitoringService } from '@api/services/monitor.service';
import { BadRequestException } from '@exceptions';

export class BusinessController {
  constructor(private readonly waMonitor: WAMonitoringService) {}

  public async fetchCatalog({ instanceName }: InstanceDto, data: getCatalogDto) {
    return await this.waMonitor.waInstances[instanceName].fetchCatalog(instanceName, data);
  }

  public async fetchCollections({ instanceName }: InstanceDto, data: getCollectionsDto) {
    return await this.waMonitor.waInstances[instanceName].fetchCollections(instanceName, data);
  }

  public async createProduct({ instanceName }: InstanceDto, data: ProductDto) {
    return await this.catalogInstance(instanceName, 'createProduct').createProduct(data);
  }

  public async updateProduct({ instanceName }: InstanceDto, data: UpdateProductDto) {
    return await this.catalogInstance(instanceName, 'updateProduct').updateProduct(data);
  }

  public async deleteProducts({ instanceName }: InstanceDto, data: DeleteProductsDto) {
    return await this.catalogInstance(instanceName, 'deleteProducts').deleteProducts(data);
  }

  public async getOrderDetails({ instanceName }: InstanceDto, data: OrderDetailsDto) {
    return await this.catalogInstance(instanceName, 'getOrderDetails').getOrderDetails(data);
  }

  /** Catalog management only exists on the Baileys channel; other channels get a clear 400. */
  private catalogInstance(instanceName: string, method: string) {
    const instance = this.waMonitor.waInstances[instanceName];
    if (typeof instance?.[method] !== 'function') {
      throw new BadRequestException(`${method} is only available for WHATSAPP-BAILEYS instances`);
    }
    return instance;
  }
}
