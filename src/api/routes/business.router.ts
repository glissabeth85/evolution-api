import { RouterBroker } from '@api/abstract/abstract.router';
import { DeleteProductsDto, OrderDetailsDto, ProductDto, UpdateProductDto } from '@api/dto/business.dto';
import { NumberDto } from '@api/dto/chat.dto';
import { businessController } from '@api/server.module';
import { createMetaErrorResponse } from '@utils/errorResponse';
import {
  catalogSchema,
  collectionsSchema,
  createProductSchema,
  deleteProductsSchema,
  orderDetailsSchema,
  updateProductSchema,
} from '@validate/validate.schema';
import { RequestHandler, Router } from 'express';

import { HttpStatus } from './index.router';

export class BusinessRouter extends RouterBroker {
  constructor(...guards: RequestHandler[]) {
    super();
    this.router
      .post(this.routerPath('getCatalog'), ...guards, async (req, res) => {
        try {
          const response = await this.dataValidate<NumberDto>({
            request: req,
            schema: catalogSchema,
            ClassRef: NumberDto,
            execute: (instance, data) => businessController.fetchCatalog(instance, data),
          });

          return res.status(HttpStatus.OK).json(response);
        } catch (error) {
          // Log error for debugging
          console.error('Business catalog error:', error);

          // Use utility function to create standardized error response
          const errorResponse = createMetaErrorResponse(error, 'business_catalog');
          return res.status(errorResponse.status).json(errorResponse);
        }
      })

      .post(this.routerPath('getCollections'), ...guards, async (req, res) => {
        try {
          const response = await this.dataValidate<NumberDto>({
            request: req,
            schema: collectionsSchema,
            ClassRef: NumberDto,
            execute: (instance, data) => businessController.fetchCollections(instance, data),
          });

          return res.status(HttpStatus.OK).json(response);
        } catch (error) {
          // Log error for debugging
          console.error('Business collections error:', error);

          // Use utility function to create standardized error response
          const errorResponse = createMetaErrorResponse(error, 'business_collections');
          return res.status(errorResponse.status).json(errorResponse);
        }
      })

      // Catalog management (Baileys only). Errors propagate to the global handler with their real status.
      .post(this.routerPath('createProduct'), ...guards, async (req, res) => {
        const response = await this.dataValidate<ProductDto>({
          request: req,
          schema: createProductSchema,
          ClassRef: ProductDto,
          execute: (instance, data) => businessController.createProduct(instance, data),
        });

        return res.status(HttpStatus.CREATED).json(response);
      })

      .put(this.routerPath('updateProduct'), ...guards, async (req, res) => {
        const response = await this.dataValidate<UpdateProductDto>({
          request: req,
          schema: updateProductSchema,
          ClassRef: UpdateProductDto,
          execute: (instance, data) => businessController.updateProduct(instance, data),
        });

        return res.status(HttpStatus.OK).json(response);
      })

      .delete(this.routerPath('deleteProducts'), ...guards, async (req, res) => {
        const response = await this.dataValidate<DeleteProductsDto>({
          request: req,
          schema: deleteProductsSchema,
          ClassRef: DeleteProductsDto,
          execute: (instance, data) => businessController.deleteProducts(instance, data),
        });

        return res.status(HttpStatus.OK).json(response);
      })

      .post(this.routerPath('getOrderDetails'), ...guards, async (req, res) => {
        const response = await this.dataValidate<OrderDetailsDto>({
          request: req,
          schema: orderDetailsSchema,
          ClassRef: OrderDetailsDto,
          execute: (instance, data) => businessController.getOrderDetails(instance, data),
        });

        return res.status(HttpStatus.OK).json(response);
      });
  }

  public readonly router: Router = Router();
}
