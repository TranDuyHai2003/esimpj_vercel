"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ClipboardSearchIcon from "./icons/ClipboardSearchIcon";

interface DeviceCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

// Hardcoded list of supported devices based on the image
const supportedDevices = [
  { model: "iPhone X", devices: "Smartphones", version: "XS/X" },
  { model: "iPhone 11", devices: "Smartphones", version: "11/Pro/Promax" },
  { model: "iPhone 12", devices: "Smartphones", version: "12/Pro/Promax" },
  { model: "iPhone 13", devices: "Smartphones", version: "13/Pro/Promax" },
  { model: "iPhone 14", devices: "Smartphones", version: "14/Pro/Promax" },
  { model: "iPhone 15", devices: "Smartphones", version: "15/Pro/Promax" },
  { model: "iPhone 16", devices: "Smartphones", version: "16/Pro/Promax" },
  { model: "iPad Mini", devices: "Tablets", version: "5th generation" },
  { model: "iPad Air", devices: "Tablets", version: "4th generation" },
  { model: "iPad Pro", devices: "Tablets", version: "3rd generation" },
  { model: "Galaxy Tab S6", devices: "Tablets", version: "S6, S6 Lite" },
  // Add more devices here if needed
];

export default function DeviceCheckModal({
  isOpen,
  onContinue,
}: DeviceCheckModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filteredDevices = supportedDevices.filter((device) =>
    device.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-sm w-full flex flex-col max-h-[80vh]">
        <h3 className="text-lg font-semibold text-gray-900 text-center p-4 border-b border-gray-200">
          Check eSIM supported devices
        </h3>

        {/* Search Input */}
        <div className="p-4">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter model name"
              className="w-full pl-4 pr-10 py-2 border border-gray-200 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <Search className="w-5 h-5 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-4">
          {filteredDevices.length > 0 ? (
            // Device List Table
            <div className="w-full text-sm">
              <div className="flex  py-4 px-2 font-bold border-b-1 border-gray-400 ">
                <div className="w-1/3 ">Model</div>
                <div className="w-1/3">Devices</div>
                <div className="w-1/3">Version</div>
              </div>
              <div className="divide-y divide-gray-400">
                {filteredDevices.map((device) => (
                  <div
                    key={device.model}
                    className="flex px-2 py-4 items-center justify-around"
                  >
                    <div className="w-1/3 text-gray-800">{device.model}</div>
                    <div className="w-1/3 ">{device.devices}</div>
                    <div className="w-1/3 ">{device.version}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Not Found View
            <div className="flex flex-col items-center justify-center text-center py-10">
              <ClipboardSearchIcon className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-600">
                Your devices model is not available, it may does not support the
                eSIM
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="p-4 w-40 m-auto">
          <button
            onClick={onContinue}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
