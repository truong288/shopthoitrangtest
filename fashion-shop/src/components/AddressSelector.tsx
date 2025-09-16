import React, { useState, useEffect } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { vietnamAddressData, Province, District, Ward } from '@/lib/vietnamData';
//import { vietnamAddressData } from "@/lib/vietnamAddressData";

interface AddressSelectorProps {
  provinceValue: string;
  districtValue: string;
  wardValue: string;
  onProvinceChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onWardChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
}

export default function AddressSelector({
  provinceValue,
  districtValue,
  wardValue,
  onProvinceChange,
  onDistrictChange,
  onWardChange,
  required = false,
  disabled = false
}: AddressSelectorProps) {
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  // Lấy tỉnh được chọn
  const selectedProvince = vietnamAddressData.find(p => p.code === provinceValue);
  
  // Lấy quận được chọn
  const selectedDistrict = districts.find(d => d.code === districtValue);
  
  // Lấy phường được chọn
  const selectedWard = wards.find(w => w.code === wardValue);

  // Cập nhật danh sách quận/huyện khi tỉnh thay đổi
  useEffect(() => {
    if (provinceValue && selectedProvince) {
      setDistricts(selectedProvince.districts);
      // Reset quận và phường khi tỉnh thay đổi
      if (districtValue) {
        onDistrictChange('');
        onWardChange('');
      }
    } else {
      setDistricts([]);
      setWards([]);
    }
  }, [provinceValue]);

  // Cập nhật danh sách phường/xã khi quận thay đổi
  useEffect(() => {
    if (districtValue && selectedDistrict) {
      setWards(selectedDistrict.wards);
      // Reset phường khi quận thay đổi
      if (wardValue) {
        onWardChange('');
      }
    } else {
      setWards([]);
    }
  }, [districtValue]);

  return (
    <div className="space-y-4">
      {/* Province Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <MapPin className="inline w-4 h-4 mr-1" />
          Tỉnh/Thành phố {required && '*'}
        </label>
        <div className="relative">
          <select
            value={provinceValue}
            onChange={(e) => onProvinceChange(e.target.value)}
            disabled={disabled}
            required={required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black appearance-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Chọn tỉnh/thành phố</option>
            {vietnamAddressData.map((province) => (
              <option key={province.code} value={province.code}>
                {province.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* District Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Quận/Huyện {required && '*'}
        </label>
        <div className="relative">
          <select
            value={districtValue}
            onChange={(e) => onDistrictChange(e.target.value)}
            disabled={disabled || !provinceValue}
            required={required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black appearance-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">
              {!provinceValue ? 'Chọn tỉnh thành trước' : 'Chọn quận/huyện'}
            </option>
            {districts.map((district) => (
              <option key={district.code} value={district.code}>
                {district.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Ward Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Phường/Xã {required && '*'}
        </label>
        <div className="relative">
          <select
            value={wardValue}
            onChange={(e) => onWardChange(e.target.value)}
            disabled={disabled || !districtValue}
            required={required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black appearance-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">
              {!districtValue ? 'Chọn quận huyện trước' : 'Chọn phường/xã'}
            </option>
            {wards.map((ward) => (
              <option key={ward.code} value={ward.code}>
                {ward.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Address Summary */}
      {selectedProvince && selectedDistrict && selectedWard && (
        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
          <strong>Địa chỉ đã chọn:</strong><br />
          {selectedWard.name}, {selectedDistrict.name}, {selectedProvince.name}
        </div>
      )}
    </div>
  );
}