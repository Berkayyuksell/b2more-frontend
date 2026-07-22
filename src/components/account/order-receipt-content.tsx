"use client";

import { useTranslation } from "@/hooks/use-translation";
import { ORDER_TYPE } from "@/lib/constants";
import { ADDRESS_TYPE } from "@/lib/order-enums";
import type { OrderDetails, OrderProduct, SiteSetting } from "@/types";

interface OrderReceiptContentProps {
  order: OrderDetails;
  orderProducts: OrderProduct[];
  setting: SiteSetting | null;
}

export function OrderReceiptContent({ order, orderProducts, setting }: OrderReceiptContentProps) {
  const { t } = useTranslation();

  const shippingAddress = order.order_address?.find((a) => a.address_type === ADDRESS_TYPE.SHIPPING);
  const outletAddress = order.outlet_address;
  const hasOutlet = outletAddress && Object.keys(outletAddress).length > 0;

  return (
    <div id="order-receipt-print" className="p-4 text-xs text-heading">
      <div className="text-center pb-3.5 border-b border-dashed border-gray-400">
        <h3 className="font-bold mb-1">{setting?.company_name}</h3>
        <h4 className="text-sm font-normal">{setting?.company_address}</h4>
        {setting?.company_phone && (
          <h5 className="text-sm font-normal">
            {t("label.tel")}: {setting.company_calling_code} {setting.company_phone}
          </h5>
        )}
      </div>

      <table className="w-full my-1.5">
        <tbody>
          <tr>
            <td className="text-left py-0.5">
              {t("label.order_id")} #{order.order_serial_no}
            </td>
          </tr>
          <tr>
            <td className="text-left py-0.5">{order.order_date}</td>
            <td className="text-right py-0.5">{order.order_time}</td>
          </tr>
        </tbody>
      </table>

      <table className="w-full">
        <thead className="border-t border-b border-dashed border-gray-400">
          <tr>
            <th className="py-1 font-normal text-left w-8">{t("label.qty")}</th>
            <th className="py-1 font-normal">
              <div className="flex justify-between">
                <span>{t("label.product_description")}</span>
                <span>{t("label.price")}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody className="border-b border-dashed border-gray-400">
          {orderProducts.map((product) => (
            <tr key={product.id}>
              <td className="align-top py-1">{product.quantity}</td>
              <td className="align-top py-1">
                <div className="flex justify-between gap-2">
                  <p>{product.product_name}</p>
                  <p>{product.subtotal_currency_price || product.total_currency_price}</p>
                </div>
                {product.variation_names && <p className="max-w-[200px]">{product.variation_names}</p>}
                {product.product_tax?.map((tax) => (
                  <p key={`${tax.tax_name}-${tax.tax_rate}`}>
                    {tax.tax_name} ({tax.tax_rate}%)
                  </p>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="py-2 pl-7">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="py-0.5 uppercase">{t("label.subtotal")}:</td>
              <td className="py-0.5 text-right">{order.subtotal_currency_price}</td>
            </tr>
            <tr>
              <td className="py-0.5 uppercase">{t("label.tax_fee")}:</td>
              <td className="py-0.5 text-right">{order.tax_currency_price}</td>
            </tr>
            <tr>
              <td className="py-0.5 uppercase">{t("label.discount")}:</td>
              <td className="py-0.5 text-right">{order.discount_currency_price}</td>
            </tr>
            {order.order_type === ORDER_TYPE.DELIVERY && (
              <tr>
                <td className="py-0.5 uppercase">{t("label.shipping_charge")}:</td>
                <td className="py-0.5 text-right">{order.shipping_charge_currency_price}</td>
              </tr>
            )}
            <tr>
              <td className="py-0.5 font-bold uppercase">{t("label.total")}:</td>
              <td className="py-0.5 font-bold text-right">{order.total_currency_price}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="py-1 border-t border-b border-dashed border-gray-400">
        <table>
          <tbody>
            <tr>
              <td className="pt-1 pb-1 pr-1">{t("label.order_type")}:</td>
              <td className="pt-1 pb-1">
                {order.order_type === ORDER_TYPE.DELIVERY ? t("label.delivery") : t("label.pick_up")}
              </td>
            </tr>
            <tr>
              <td className="pt-1 pb-1 pr-1">{t("label.payment_type")}:</td>
              <td className="pt-1 pb-1">{order.payment_method_name}</td>
            </tr>
            <tr>
              <td className="pt-1 pb-1 pr-1">{t("label.order_date_time")}:</td>
              <td className="pt-1 pb-1">{order.order_datetime}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="py-1 border-b border-dashed border-gray-400">
        <table>
          <tbody>
            {order.order_type === ORDER_TYPE.DELIVERY && shippingAddress && (
              <>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.customer")}:</td>
                  <td className="pt-1 pb-1">{shippingAddress.full_name}</td>
                </tr>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.phone")}:</td>
                  <td className="pt-1 pb-1">
                    {shippingAddress.country_code}
                    {shippingAddress.phone}
                  </td>
                </tr>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.address")}:</td>
                  <td className="pt-1 pb-1">
                    {[shippingAddress.address, shippingAddress.city, shippingAddress.state, shippingAddress.country, shippingAddress.zip_code]
                      .filter(Boolean)
                      .join(", ")}
                  </td>
                </tr>
              </>
            )}
            {order.order_type === ORDER_TYPE.PICK_UP && hasOutlet && (
              <>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.customer")}:</td>
                  <td className="pt-1 pb-1">{order.user?.name}</td>
                </tr>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.phone")}:</td>
                  <td className="pt-1 pb-1">
                    {order.user?.country_code}
                    {order.user?.phone}
                  </td>
                </tr>
                <tr>
                  <td className="pt-1 pb-1 pr-1">{t("label.outlet")}:</td>
                  <td className="pt-1 pb-1">
                    {[outletAddress.address, outletAddress.state, outletAddress.city, outletAddress.zip_code]
                      .filter(Boolean)
                      .join(", ")}
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="text-center pt-2 pb-4">
        <p className="text-[11px] leading-[14px] capitalize">{t("message.thank_you")}</p>
        <p className="text-[11px] leading-[14px] capitalize">{t("message.please_come_again")}</p>
      </div>

      {setting?.company_name && (
        <div className="flex flex-col items-end">
          <h5 className="text-[8px] font-normal text-left w-[46px] leading-[10px]">
            {t("label.powered_by")}
          </h5>
          <h6 className="text-xs font-normal leading-4">{setting.company_name}</h6>
        </div>
      )}
    </div>
  );
}
