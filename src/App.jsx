import React, { useRef, useState, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import * as cocoSsd from '@tensorflow-models/coco-ssd'

// Comprehensive waste classification database - MASSIVELY EXPANDED
const WASTE_DATABASE = {
  // ===== PLASTIC WASTE =====
  'bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse the bottle to remove any liquids. Cap is optional but recommended to remove. Place in blue recycling bin.', eco: '+15 Eco Points' },
  'water bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse thoroughly before recycling. Plastic water bottles are 100% recyclable.', eco: '+15 Eco Points' },
  'soda bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Empty completely, rinse, and recycle. Saves energy equivalent to powering a laptop for hours.', eco: '+15 Eco Points' },
  'plastic cup': { category: 'Plastic Waste', recyclable: 'Depends', bin: 'Blue Bin (check local guidelines)', instruction: 'Rinse thoroughly. Check if #1 or #2 plastic (check bottom). Most plastic cups are recyclable.', eco: '+10 Eco Points' },
  'cup': { category: 'Plastic/Paper Waste', recyclable: 'Depends on type', bin: 'Blue Bin (if plastic) / Brown Bin (if paper)', instruction: 'Empty any contents and rinse. Check if plastic or paper and place in respective bin.', eco: '+10 Eco Points' },
  'plastic bag': { category: 'Plastic Waste', recyclable: 'No (in normal bins)', bin: 'Take to retail drop-off', instruction: 'Do NOT put plastic bags in recycling bins - they jam sorting machines. Take to grocery stores or dedicated drop-off points.', eco: '+5 Eco Points' },
  'shopping bag': { category: 'Plastic Waste', recyclable: 'No', bin: 'Retail plastic bag collection', instruction: 'Most grocery stores accept used plastic bags. Do not put in curbside recycling.', eco: '+5 Eco Points' },
  'plastic wrap': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Plastic wrap and cling film jam recycling equipment. Dispose in trash or look for specialized recyclers.', eco: '+3 Eco Points' },
  'straw': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Plastic straws are too small and contaminate recycling. Discard in trash. Consider reusable alternatives!', eco: '+3 Eco Points' },
  'plastic straw': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Plastic straws are problematic in recycling. Discard properly and switch to metal or bamboo alternatives.', eco: '+3 Eco Points' },
  'utensil': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Plastic utensils are too small for sorting. Discard in trash. Some programs accept them - check locally.', eco: '+3 Eco Points' },
  'plastic fork': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Too small for recycling machinery. Dispose in trash or compost if plant-based.', eco: '+3 Eco Points' },
  'plastic spoon': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Too small for automated sorting. Compost if bioplastic, otherwise trash.', eco: '+3 Eco Points' },
  'plastic plate': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Food contamination makes recycling difficult. Compost if bioplastic, otherwise trash.', eco: '+5 Eco Points' },
  'plastic container': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse thoroughly to remove food residue. Check if #1 or #2 plastic.', eco: '+10 Eco Points' },
  'food container': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Remove food, rinse, and recycle. Most takeout containers are recyclable.', eco: '+10 Eco Points' },
  'tupperware': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Empty and rinse. Most plastic food storage containers are recyclable.', eco: '+10 Eco Points' },
  'takeout box': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse out food residue first. Most are accepted in curbside programs.', eco: '+10 Eco Points' },
  'clamshell': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Food storage clamshells are recyclable. Rinse before placing in bin.', eco: '+10 Eco Points' },
  'plastic tray': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Remove film covering and rinse. Most plastic trays are #1 or #2 plastic.', eco: '+10 Eco Points' },
  'blister pack': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'The plastic and cardboard combination is difficult to recycle. Some retailers accept for recycling programs.', eco: '+5 Eco Points' },
  'plastic packaging': { category: 'Plastic Waste', recyclable: 'Check', bin: 'Blue Bin (if recyclable code)', instruction: 'Check the recycling code on the bottom (1-7). Codes 1 and 2 are readily accepted.', eco: '+8 Eco Points' },
  'bubble wrap': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash or specialty recycling', instruction: 'Jams sorting equipment. Check if local plastic film drop-off programs accept it.', eco: '+5 Eco Points' },
  'packing peanuts': { category: 'Plastic Waste', recyclable: 'No', bin: 'Reuse or trash', instruction: 'Hard to recycle. Save for reuse or check with shipping stores for take-back programs.', eco: '+5 Eco Points' },
  'styrofoam': { category: 'Plastic Waste', recyclable: 'Special Disposal', bin: 'Specialty Recycling or Trash', instruction: 'Most curbside programs do not accept styrofoam. Check for specialty recyclers or reuse.', eco: '+5 Eco Points' },
  'plastic foam': { category: 'Plastic Waste', recyclable: 'Special Disposal', bin: 'Specialty Recycling', instruction: 'Styrofoam and foam packaging require special recycling. Check local options.', eco: '+5 Eco Points' },
  'milk jug': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse thoroughly before recycling. Milk jugs are #2 plastic, easily recyclable.', eco: '+12 Eco Points' },
  'detergent bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse empty bottle. Most laundry detergent bottles are #2 plastic.', eco: '+12 Eco Points' },
  'shampoo bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Rinse out residue. Most shampoo bottles are #1 or #2 plastic.', eco: '+10 Eco Points' },
  'soap bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Empty and rinse. Hand soap bottles are easily recyclable.', eco: '+10 Eco Points' },
  'condiment bottle': { category: 'Plastic Waste', recyclable: 'Yes', bin: 'Blue Bin', instruction: 'Remove cap, rinse thoroughly. Ketchup, mustard bottles are recyclable.', eco: '+10 Eco Points' },
  'spray bottle': { category: 'Plastic Waste', recyclable: 'Check', bin: 'Check locally', instruction: 'Many programs do not accept spray bottles due to the trigger mechanism. Check local guidelines.', eco: '+8 Eco Points' },
  'toy': { category: 'Mixed/Plastic Waste', recyclable: 'No', bin: 'Trash or Donation', instruction: 'Most toys cannot be recycled curbside. Donate if in good condition or discard.', eco: '+5 Eco Points' },
  'plastic toy': { category: 'Mixed/Plastic Waste', recyclable: 'No', bin: 'Donation or Trash', instruction: 'Hard plastic toys are difficult to recycle. Donate to thrift stores if functional.', eco: '+5 Eco Points' },

  // ===== PAPER & CARDBOARD WASTE =====
  'paper': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Brown/Beige Bin', instruction: 'Keep paper dry and place in paper recycling bin. Remove plastic windows from envelopes.', eco: '+8 Eco Points' },
  'sheet of paper': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Brown/Beige Bin', instruction: 'Single sheets or pads of paper are fully recyclable. Keep dry.', eco: '+8 Eco Points' },
  'white paper': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Office paper is highly recyclable. Shred if confidential but still recyclable.', eco: '+8 Eco Points' },
  'newspaper': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Brown/Beige Bin', instruction: 'Bundle newspaper with twine. Takes 5-14 days to recycle into new paper.', eco: '+10 Eco Points' },
  'cardboard': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Brown/Beige Bin', instruction: 'Break down boxes and flatten. Remove plastic tape. Highly recyclable!', eco: '+15 Eco Points' },
  'cardboard box': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Brown/Beige Bin', instruction: 'Flatten completely and break down. Cardboard is easily recycled.', eco: '+15 Eco Points' },
  'box': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Cardboard bin', instruction: 'Flatten and break down. Most boxes are recyclable cardboard.', eco: '+15 Eco Points' },
  'shipping box': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Cardboard collection', instruction: 'Remove all packing materials, flatten, and recycle cardboard.', eco: '+15 Eco Points' },
  'cereal box': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Flatten and place in paper recycling. Remove any plastic windows first.', eco: '+10 Eco Points' },
  'book': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Remove plastic covers if possible. Can be donated to libraries or recycled.', eco: '+12 Eco Points' },
  'magazine': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Magazines are easily recyclable. Keep dry and place in paper recycling.', eco: '+10 Eco Points' },
  'brochure': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Glossy paper brochures are recyclable in most programs.', eco: '+8 Eco Points' },
  'envelope': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Remove plastic windows and metal clasps. Paper portion is recyclable.', eco: '+8 Eco Points' },
  'mail': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Most mail is recyclable paper. Remove plastic windows and shred if desired.', eco: '+8 Eco Points' },
  'junk mail': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Junk mail is recyclable paper. Check for plastic windows before recycling.', eco: '+8 Eco Points' },
  'notebook': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Remove spiral binding or metal spirals. Paper is recyclable.', eco: '+10 Eco Points' },
  'notepad': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Notepads are recyclable. Remove sticky adhesive if possible.', eco: '+8 Eco Points' },
  'sticky note': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Adhesive is minimal and will not harm recycling. Recycle with paper.', eco: '+3 Eco Points' },
  'paper bag': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Remove plastic windows. Reuse or recycle paper bags easily.', eco: '+10 Eco Points' },
  'kraft paper': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Brown kraft paper is fully recyclable. Flatten if needed.', eco: '+10 Eco Points' },
  'napkin': { category: 'Paper Waste', recyclable: 'Check', bin: 'Compost or Trash (if soiled)', instruction: 'Clean paper napkins may be recyclable, but soiled ones should go to compost/trash.', eco: '+3 Eco Points' },
  'tissue': { category: 'Paper Waste', recyclable: 'No', bin: 'Trash/Compost', instruction: 'Used tissues cannot be recycled due to contamination. Discard in trash or compost.', eco: '+0 Eco Points' },
  'paper towel': { category: 'Paper Waste', recyclable: 'No', bin: 'Trash/Compost', instruction: 'Paper towels are too contaminated for recycling. Compost if unsoiled or trash.', eco: '+0 Eco Points' },
  'toilet paper': { category: 'Paper Waste', recyclable: 'No', bin: 'Trash/Plumbing System', instruction: 'Toilet paper goes down the drain or in trash. Never place in recycling.', eco: '+0 Eco Points' },
  'paper napkin': { category: 'Paper Waste', recyclable: 'Check', bin: 'Compost (if clean)', instruction: 'Clean paper napkins can be composted or recycled if dry.', eco: '+3 Eco Points' },
  'wrapping paper': { category: 'Paper Waste', recyclable: 'Check', bin: 'Paper Bin (if plain)', instruction: 'Plain wrapping paper is recyclable. Metallic or non-paper coatings should be composted.', eco: '+8 Eco Points' },
  'label': { category: 'Paper Waste', recyclable: 'Yes', bin: 'Paper Bin', instruction: 'Paper labels are recyclable. Remove from containers when possible.', eco: '+3 Eco Points' },
  'sticker': { category: 'Paper Waste', recyclable: 'Check', bin: 'Trash (if vinyl) / Paper Bin (if paper)', instruction: 'Paper stickers are recyclable, but vinyl stickers should be removed.', eco: '+3 Eco Points' },

  // ===== GLASS WASTE =====
  'glass bottle': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin (Glass)', instruction: 'Rinse thoroughly. Remove metal caps. Place in glass recycling bin. Infinitely recyclable!', eco: '+18 Eco Points' },
  'glass': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin (Glass)', instruction: 'Ensure no sharp edges. Place in glass recycling bin. Broken glass should be wrapped in newspaper first.', eco: '+15 Eco Points' },
  'jar': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin (Glass)', instruction: 'Rinse thoroughly. Metal lids can be placed in a separate metal recycling bin.', eco: '+15 Eco Points' },
  'glass jar': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'Food jars are excellent for recycling. Rinse and recycle or reuse.', eco: '+15 Eco Points' },
  'wine bottle': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'Remove cork and rinse. Wine bottles are standard glass recycling.', eco: '+15 Eco Points' },
  'beer bottle': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'Rinse bottle. Check for deposit/return value before recycling.', eco: '+15 Eco Points' },
  'liquor bottle': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'Empty and rinse. Glass bottles are infinitely recyclable.', eco: '+15 Eco Points' },
  'juice bottle': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'Rinse thoroughly. Glass juice bottles are fully recyclable.', eco: '+12 Eco Points' },
  'water glass': { category: 'Glass Waste', recyclable: 'Check', bin: 'Trash (most) / Special (if tempered)', instruction: 'Some drinking glasses cannot be recycled due to different melting points. Check locally.', eco: '+10 Eco Points' },
  'broken glass': { category: 'Glass Waste', recyclable: 'Yes (with care)', bin: 'Green Bin (wrapped)', instruction: 'Wrap broken glass in newspaper or cardboard for safety. Alert recyclers if possible.', eco: '+10 Eco Points' },
  'glass container': { category: 'Glass Waste', recyclable: 'Yes', bin: 'Green Bin', instruction: 'All food and beverage glass containers are recyclable.', eco: '+15 Eco Points' },
  'glass cup': { category: 'Glass Waste', recyclable: 'Check', bin: 'Trash (most)', instruction: 'Drinking glasses often have different melting points and cannot be recycled curbside.', eco: '+8 Eco Points' },
  'vase': { category: 'Glass Waste', recyclable: 'Check', bin: 'Trash or reuse', instruction: 'Most decorative glass cannot be recycled. Check if local programs accept it.', eco: '+5 Eco Points' },

  // ===== METAL WASTE =====
  'can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Yellow/Metal Bin', instruction: 'Rinse and remove labels. Aluminum cans save 95% energy vs new production!', eco: '+20 Eco Points' },
  'aluminum can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Aluminum is endlessly recyclable. Rinse before recycling.', eco: '+20 Eco Points' },
  'tin can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Remove both ends. Rinse out food. Steel cans are easily recycled.', eco: '+15 Eco Points' },
  'steel can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Rinse empty. Steel from cans is 100% recyclable.', eco: '+15 Eco Points' },
  'soda can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Crush if space is limited. Aluminum cans are highly valuable for recycling.', eco: '+20 Eco Points' },
  'beer can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Rinse. Check for deposit/return value in some regions.', eco: '+20 Eco Points' },
  'food can': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Rinse inside thoroughly. Both ends can be removed and recycled.', eco: '+15 Eco Points' },
  'metal lid': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Metal lids from jars are recyclable. Place in metal bin.', eco: '+5 Eco Points' },
  'metal cap': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Metal bottle caps can be recycled. Check local guidelines.', eco: '+3 Eco Points' },
  'fork': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Metal cutlery is easily recyclable. Place in metal bin.', eco: '+8 Eco Points' },
  'spoon': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Metal spoons are recyclable. Handle sharp edges safely.', eco: '+8 Eco Points' },
  'knife': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Wrap sharp edges with paper. Metal knives are recyclable.', eco: '+8 Eco Points' },
  'scissors': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Wrap sharp edges safely. Metal scissors are recyclable.', eco: '+10 Eco Points' },
  'metal utensil': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'All metal eating utensils are recyclable. Rinse before placing in bin.', eco: '+8 Eco Points' },
  'aluminum foil': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Crumple into a ball to avoid contamination. Aluminum foil is recyclable.', eco: '+5 Eco Points' },
  'foil': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Clean aluminum foil can be recycled if balled up.', eco: '+5 Eco Points' },
  'nail': { category: 'Metal Waste', recyclable: 'Check', bin: 'Metal recycling/Special', instruction: 'Nails may jam machinery. Check if local metal recyclers accept them.', eco: '+3 Eco Points' },
  'screw': { category: 'Metal Waste', recyclable: 'Check', bin: 'Metal recycling/Special', instruction: 'Small metal fasteners may not be accepted. Check locally.', eco: '+3 Eco Points' },
  'bolt': { category: 'Metal Waste', recyclable: 'Check', bin: 'Scrap Metal Yard', instruction: 'Small bolts should go to scrap metal facilities, not curbside recycling.', eco: '+5 Eco Points' },
  'wire': { category: 'Metal Waste', recyclable: 'Check', bin: 'Scrap Metal or E-Waste', instruction: 'Metal wire may need to go to scrap metal yard depending on type.', eco: '+5 Eco Points' },
  'metal wire': { category: 'Metal Waste', recyclable: 'Check', bin: 'Scrap Metal Yard', instruction: 'Copper wire and other wires should go to scrap metal recyclers.', eco: '+8 Eco Points' },
  'aluminum foil tray': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Rinse out food residue. Aluminum trays are fully recyclable.', eco: '+8 Eco Points' },
  'metal tray': { category: 'Metal Waste', recyclable: 'Yes', bin: 'Metal Bin', instruction: 'Rinse and recycle metal baking trays and food trays.', eco: '+8 Eco Points' },

  // ===== ORGANIC/COMPOSTABLE WASTE =====
  'apple': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Brown Bin (Compost)', instruction: 'Place fruit in compost or green waste bin. Decomposes in 2-3 weeks.', eco: '+10 Eco Points' },
  'banana': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Brown Bin (Compost)', instruction: 'Peel separately if possible. Place in compost bin. Decomposes in 3-6 months.', eco: '+10 Eco Points' },
  'orange': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Brown Bin (Compost)', instruction: 'Remove stickers if any. Place in compost bin. Peel is excellent for mulching.', eco: '+10 Eco Points' },
  'fruit': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'All fresh fruit waste is compostable. Speed depends on type.', eco: '+10 Eco Points' },
  'vegetable': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Vegetable scraps are excellent for compost. Chop larger pieces.', eco: '+8 Eco Points' },
  'leaf': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste Bin', instruction: 'Place leaves in garden waste bin. Excellent for mulching.', eco: '+8 Eco Points' },
  'leaves': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste Bin', instruction: 'Fallen leaves are composted seasonally. Some programs accept in bulk.', eco: '+8 Eco Points' },
  'grass': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste Bin', instruction: 'Grass clippings are ideal for compost. Do not include if treated with chemicals.', eco: '+8 Eco Points' },
  'grass clippings': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste', instruction: 'Mowed grass decomposes quickly in compost. Great nutrient source.', eco: '+8 Eco Points' },
  'branch': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste Bin', instruction: 'Small branches can be chipped or added to green waste. Larger ones need chipping.', eco: '+5 Eco Points' },
  'twigs': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Green Waste', instruction: 'Small twigs and branches are composted. Check size limits.', eco: '+5 Eco Points' },
  'plant': { category: 'Mixed Waste/Organic', recyclable: 'Compostable', bin: 'Compost/Green Waste', instruction: 'Potted plants: remove soil and compost. Check if dirt is recyclable with bin.', eco: '+8 Eco Points' },
  'flowers': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Fresh flowers are fully compostable. Remove any plastic ties first.', eco: '+8 Eco Points' },
  'food scraps': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'All raw food scraps are compostable. Avoid meat and dairy for home compost.', eco: '+10 Eco Points' },
  'food waste': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Food waste is increasingly accepted in municipal compost programs.', eco: '+10 Eco Points' },
  'coffee grounds': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Coffee grounds and filters are excellent for compost. Rich in nitrogen.', eco: '+5 Eco Points' },
  'tea bags': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Most paper tea bags are compostable. Remove staples if present.', eco: '+5 Eco Points' },
  'eggshell': { category: 'Organic Waste', recyclable: 'Compostable', bin: 'Compost Bin', instruction: 'Eggshells add calcium to compost. Crush before adding.', eco: '+5 Eco Points' },

  // ===== E-WASTE (ELECTRONICS) =====
  'battery': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Battery Recycling', instruction: 'NEVER in regular bins! Take to e-waste center, battery drop-off, or retailer take-back program.', eco: '+25 Eco Points' },
  'alkaline battery': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'Battery Recycler', instruction: 'Alkaline batteries contain toxic materials. Take to battery recycling program.', eco: '+20 Eco Points' },
  'lithium battery': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Lithium batteries are fire hazards. Take to certified e-waste recycler immediately.', eco: '+25 Eco Points' },
  'rechargeable battery': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'High value recycling. Take to e-waste center or manufacturer take-back.', eco: '+25 Eco Points' },
  'cell phone': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Manufacturer Recycling', instruction: 'Contains valuable metals and toxins. E-waste center or manufacturer take-back.', eco: '+30 Eco Points' },
  'phone': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Mobile phones contain precious metals and hazardous materials. Recycle at e-waste facility.', eco: '+30 Eco Points' },
  'smartphone': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Smartphones are valuable e-waste. Check manufacturer take-back programs first.', eco: '+30 Eco Points' },
  'monitor': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Computer monitors contain hazardous materials. Take to certified e-waste recycler.', eco: '+35 Eco Points' },
  'computer monitor': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'LCD/LED monitors need special recycling. Check local e-waste programs.', eco: '+35 Eco Points' },
  'tv': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Televisions contain valuable materials and hazards. Take to certified e-waste recycler. Many retailers offer free e-waste drop-off.', eco: '+40 Eco Points' },
  'television': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Recycling', instruction: 'All TVs (CRT, LCD, Plasma, LED) are e-waste. Contact local e-waste facility or Best Buy/retailers for free recycling.', eco: '+40 Eco Points' },
  'laptop': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Laptops contain valuable metals and batteries. Take to e-waste recycler or manufacturer program.', eco: '+35 Eco Points' },
  'computer': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Recycling', instruction: 'Desktop computers are valuable e-waste. Wipe data first. Take to certified e-waste recycler.', eco: '+35 Eco Points' },
  'printer': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Printers contain electronic components. Take to e-waste facility or check manufacturer programs.', eco: '+25 Eco Points' },
  'keyboard': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Electronic keyboards need e-waste recycling. Some contain batteries.', eco: '+20 Eco Points' },
  'mouse': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Computer mice are e-waste. Take to e-waste recycling center.', eco: '+15 Eco Points' },
  'headphones': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Electronic headphones contain batteries and metals. E-waste recycling required.', eco: '+20 Eco Points' },
  'earbuds': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Wireless earbuds have batteries. Take to e-waste facility.', eco: '+20 Eco Points' },
  'charger': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'All electronic chargers are e-waste. Some contain hazardous materials.', eco: '+15 Eco Points' },
  'power cable': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Scrap Metal', instruction: 'Copper in cables is valuable. Take to e-waste center.', eco: '+10 Eco Points' },
  'circuit board': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Printed circuit boards contain precious metals. Take to certified e-waste recycler.', eco: '+30 Eco Points' },
  'hard drive': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Data Destruction', instruction: 'Hard drives must be destroyed for data security. Take to certified e-waste facility.', eco: '+25 Eco Points' },
  'camera': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Digital and film cameras contain electronic components. E-waste recycling required.', eco: '+25 Eco Points' },
  'gaming console': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Video game consoles are e-waste. Check manufacturer take-back programs.', eco: '+25 Eco Points' },
  'tablet': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Tablets contain batteries and valuable materials. Take to e-waste recycler.', eco: '+30 Eco Points' },
  'smartwatch': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Smartwatches contain batteries and electronics. E-waste recycling needed.', eco: '+20 Eco Points' },
  'router': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'WiFi routers and modems are electronic waste. Take to certified facility.', eco: '+15 Eco Points' },
  'modem': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Internet modems contain hazardous materials. E-waste recycling required.', eco: '+15 Eco Points' },
  'microwave': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Appliance Recycling', instruction: 'Microwaves contain hazardous materials. Take to appliance or e-waste recycler.', eco: '+25 Eco Points' },
  'toaster': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Appliance Recycling', instruction: 'Electric toasters are e-waste. Check appliance recycling programs.', eco: '+15 Eco Points' },
  'coffee maker': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Appliance', instruction: 'Electric coffee makers are e-waste. Take to appliance or e-waste recycler.', eco: '+15 Eco Points' },
  'hairdryer': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Electric hairdryers are e-waste. E-waste recycling required.', eco: '+12 Eco Points' },
  'electric drill': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste/Tool Recycling', instruction: 'Power tools are e-waste. Take to e-waste facility or tool recycling program.', eco: '+20 Eco Points' },
  'speaker': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste Center', instruction: 'Electronic speakers contain valuable materials. E-waste recycling needed.', eco: '+15 Eco Points' },
  'amplifier': { category: 'E-Waste', recyclable: 'Special Disposal', bin: 'E-Waste', instruction: 'Audio amplifiers are e-waste. Take to certified e-waste recycler.', eco: '+20 Eco Points' },

  // ===== TEXTILE & CLOTHING WASTE =====
  'clothing': { category: 'Textile Waste', recyclable: 'Donate/Upcycle First', bin: 'Textile Recycling or Donation', instruction: 'Donate wearable clothing to thrift stores. Worn out items can go to textile recyclers.', eco: '+15 Eco Points' },
  'shirt': { category: 'Textile Waste', recyclable: 'Donate/Reuse', bin: 'Clothing Donation', instruction: 'Donate if wearable. If worn, take to textile recycler or use as rags.', eco: '+10 Eco Points' },
  'pants': { category: 'Textile Waste', recyclable: 'Donate/Reuse', bin: 'Clothing Donation', instruction: 'Donate to thrift stores or textile recyclers for worn items.', eco: '+10 Eco Points' },
  'sock': { category: 'Textile Waste', recyclable: 'Reuse/Upcycle', bin: 'Textile Recycling/Trash', instruction: 'Odd socks can be upcycled or taken to textile recyclers.', eco: '+5 Eco Points' },
  'shoe': { category: 'Textile Waste', recyclable: 'Donate/Specialized Recycling', bin: 'Textile Recycler/Donation', instruction: 'Donate wearable shoes. Some programs accept worn shoes for recycling.', eco: '+10 Eco Points' },
  'towel': { category: 'Textile Waste', recyclable: 'Donate/Upcycle', bin: 'Donation or Textile Recycling', instruction: 'Donate used towels or use as rags. Textile recyclers accept worn towels.', eco: '+10 Eco Points' },
  'cloth': { category: 'Textile Waste', recyclable: 'Reuse/Upcycle', bin: 'Reuse or Textile Recycling', instruction: 'Reuse cloth scraps as rags. Textile recyclers accept clean fabrics.', eco: '+8 Eco Points' },
  'fabric': { category: 'Textile Waste', recyclable: 'Donate/Textile Recycling', bin: 'Textile Recycler', instruction: 'Unwanted fabric can be donated or taken to textile recyclers.', eco: '+8 Eco Points' },
  'blanket': { category: 'Textile Waste', recyclable: 'Donate/Reuse', bin: 'Donation Center', instruction: 'Donate blankets to shelters or textile recyclers for worn items.', eco: '+12 Eco Points' },
  'pillow': { category: 'Textile Waste', recyclable: 'Donation', bin: 'Donation Center', instruction: 'Donate clean pillows or take to textile recyclers.', eco: '+10 Eco Points' },
  'bag': { category: 'Textile Waste', recyclable: 'Donate/Reuse', bin: 'Reuse or Textile Recycling', instruction: 'Reuse bags or donate to textile recyclers.', eco: '+8 Eco Points' },

  // ===== CONSTRUCTION & FURNITURE WASTE =====
  'wood': { category: 'Construction/Wood Waste', recyclable: 'Yes (if untreated)', bin: 'Wood Recycling', instruction: 'Untreated wood can be recycled. Pressure-treated wood is hazardous and needs special disposal.', eco: '+15 Eco Points' },
  'wooden furniture': { category: 'Construction/Furniture Waste', recyclable: 'Donate/Specialized Recycling', bin: 'Furniture Donation or Recycling', instruction: 'Donate usable furniture. Broken pieces go to wood recyclers or landfill.', eco: '+20 Eco Points' },
  'chair': { category: 'Furniture Waste', recyclable: 'Donate/Reuse', bin: 'Donation Center', instruction: 'Donate reusable chairs. Broken ones can be repaired or taken to wood recyclers.', eco: '+12 Eco Points' },
  'table': { category: 'Furniture Waste', recyclable: 'Donate/Specialized Recycling', bin: 'Donation Center', instruction: 'Donate or check for wood/furniture recycling programs.', eco: '+15 Eco Points' },
  'desk': { category: 'Furniture Waste', recyclable: 'Donate/Reuse', bin: 'Office Furniture Donation', instruction: 'Many offices accept donated desks. Otherwise check furniture recyclers.', eco: '+15 Eco Points' },
  'shelf': { category: 'Furniture Waste', recyclable: 'Donate/Reuse', bin: 'Donation Center', instruction: 'Donate or check for wood recycling programs.', eco: '+12 Eco Points' },
  'drawer': { category: 'Furniture Waste', recyclable: 'Donation/Reuse', bin: 'Donation Center', instruction: 'Reuse or donate as part of furniture set.', eco: '+10 Eco Points' },
  'mattress': { category: 'Furniture Waste', recyclable: 'Specialized Recycling', bin: 'Mattress Recycling', instruction: 'Many areas have mattress recycling programs. Check local options.', eco: '+20 Eco Points' },
  'carpet': { category: 'Textile/Construction Waste', recyclable: 'Specialized Recycling', bin: 'Carpet Recycling Program', instruction: 'Some areas have carpet recycling programs. Otherwise specialized disposal needed.', eco: '+15 Eco Points' },
  'drywall': { category: 'Construction Waste', recyclable: 'Yes', bin: 'C&D Recycling', instruction: 'Drywall recycling is common. Take to construction waste facility.', eco: '+10 Eco Points' },
  'brick': { category: 'Construction Waste', recyclable: 'Yes', bin: 'Construction Recycling', instruction: 'Bricks are reused in construction. Take to C&D recycling center.', eco: '+15 Eco Points' },
  'concrete': { category: 'Construction Waste', recyclable: 'Yes', bin: 'C&D Recycling', instruction: 'Concrete is crushed and reused. Take to construction waste facility.', eco: '+15 Eco Points' },
  'tile': { category: 'Construction Waste', recyclable: 'Check', bin: 'C&D Recycling or Reuse', instruction: 'Some tiles can be reused or recycled. Check with construction waste facility.', eco: '+10 Eco Points' },
  'insulation': { category: 'Construction Waste', recyclable: 'Check', bin: 'Construction Recycling or Hazardous Waste', instruction: 'Fiberglass insulation may need special disposal. Take to construction waste facility.', eco: '+10 Eco Points' },

  // ===== HAZARDOUS WASTE =====
  'paint': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste Collection', instruction: 'NEVER in regular trash or recycling! Take to hazardous waste facility. Some retailers accept paint cans.', eco: '+20 Eco Points' },
  'paint can': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste Center', instruction: 'Metal paint cans should go to hazardous waste collection. Some retailers offer free disposal.', eco: '+15 Eco Points' },
  'oil': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste/Oil Recycling', instruction: 'Used oil can be recycled at auto shops. Never pour down drain or put in trash.', eco: '+25 Eco Points' },
  'motor oil': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Oil Recycling Center', instruction: 'Take used motor oil to auto service centers or waste collection events.', eco: '+25 Eco Points' },
  'cleaning product': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste Collection', instruction: 'Chemical cleaners need hazardous waste disposal. Check local collection events.', eco: '+10 Eco Points' },
  'pesticide': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste Center', instruction: 'All pesticides are hazardous. Take to waste collection facility. Never pour down drain.', eco: '+15 Eco Points' },
  'lightbulb': { category: 'E-Waste/Hazardous', recyclable: 'Special Disposal', bin: 'Hazardous Waste/E-Waste', instruction: 'CFL bulbs contain mercury. LED bulbs may be recyclable. Check local guidelines.', eco: '+15 Eco Points' },
  'fluorescent bulb': { category: 'Hazardous Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste Center', instruction: 'Fluorescent and CFL bulbs contain mercury. Take to hazardous waste facility.', eco: '+15 Eco Points' },
  'batteries': { category: 'Hazardous Waste/E-Waste', recyclable: 'Special Disposal', bin: 'Hazardous Waste/E-Waste', instruction: 'All types of batteries are hazardous. Take to specialized recycling facility.', eco: '+25 Eco Points' },

  // ===== RUBBER & PLASTIC ITEMS =====
  'tire': { category: 'Rubber Waste', recyclable: 'Specialized Recycling', bin: 'Tire Recycling Center', instruction: 'Tires can be recycled into playground surfaces, rubberized asphalt. Take to tire shop or recycler.', eco: '+20 Eco Points' },
  'rubber': { category: 'Rubber Waste', recyclable: 'Check', bin: 'Specialty Recycling', instruction: 'Some rubber items can be recycled. Check with specialty recyclers.', eco: '+10 Eco Points' },
  'shoe sole': { category: 'Rubber Waste', recyclable: 'Check', bin: 'Textile/Rubber Recycling', instruction: 'Rubber soles may be recyclable separately. Check local options.', eco: '+5 Eco Points' },

  // ===== MISCELLANEOUS ITEMS =====
  'mirror': { category: 'Glass Waste', recyclable: 'No', bin: 'Trash', instruction: 'Mirrors have reflective backing and cannot go in glass recycling. Dispose as trash.', eco: '+0 Eco Points' },
  'window': { category: 'Glass Waste', recyclable: 'Check', bin: 'Glass Recycling/Specialty', instruction: 'Window glass may differ from bottles. Check if local program accepts.', eco: '+10 Eco Points' },
  'light bulb': { category: 'E-Waste/Hazardous', recyclable: 'Special Disposal', bin: 'Hazardous Waste', instruction: 'CFL bulbs contain mercury. LED bulbs may be recyclable. Check locally.', eco: '+12 Eco Points' },
  'incandescent bulb': { category: 'Trash', recyclable: 'No', bin: 'Trash', instruction: 'Incandescent bulbs can go in regular trash. LED/CFL need special disposal.', eco: '+0 Eco Points' },
  'leather': { category: 'Textile Waste', recyclable: 'Donation/Specialized', bin: 'Donation or Textile Recycler', instruction: 'Donate leather items or check for specialty leather recyclers.', eco: '+10 Eco Points' },
  'rubber glove': { category: 'Rubber Waste', recyclable: 'Check', bin: 'Trash or Specialty Recycling', instruction: 'Most rubber gloves go to trash. Check if latex recycling available.', eco: '+3 Eco Points' },
  'plastic glove': { category: 'Plastic Waste', recyclable: 'No', bin: 'Trash', instruction: 'Plastic gloves are contaminated and cannot be recycled. Dispose in trash.', eco: '+0 Eco Points' },
  'rope': { category: 'Textile Waste', recyclable: 'Check', bin: 'Textile Recycling', instruction: 'Natural fiber rope is compostable. Synthetic rope may be recyclable.', eco: '+5 Eco Points' },
  'cord': { category: 'Mixed Waste', recyclable: 'Check', bin: 'Mixed Recycling/Specialty', instruction: 'Check material type. Power cords are e-waste. Natural fibers may be compostable.', eco: '+5 Eco Points' },
}

// Map COCO-SSD detected objects to waste categories with improved fuzzy matching
const mapDetectionToWaste = (detectionLabel) => {
  const label = detectionLabel.toLowerCase().trim()

  // Direct matches (exact or partial key matches)
  if (WASTE_DATABASE[label]) return WASTE_DATABASE[label]

  // Check for partial matches in database keys
  const dbKeys = Object.keys(WASTE_DATABASE)
  for (let key of dbKeys) {
    if (label.includes(key) || key.includes(label)) {
      return WASTE_DATABASE[key]
    }
  }

  // Intelligent pattern matching for common objects
  if (label.includes('bottle') || label.includes('beverage')) return WASTE_DATABASE['bottle']
  if (label.includes('cup') || label.includes('glass') || label.includes('drinking')) return WASTE_DATABASE['cup']
  if (label.includes('apple') || label.includes('banana') || label.includes('orange') || label.includes('fruit')) return WASTE_DATABASE['apple']
  if (label.includes('paper') || label.includes('newspaper') || label.includes('cardboard')) return WASTE_DATABASE['paper']
  if (label.includes('can') || label.includes('aluminum') || label.includes('soda')) return WASTE_DATABASE['can']
  if (label.includes('plastic')) return WASTE_DATABASE['bottle']
  if (label.includes('glass')) return WASTE_DATABASE['glass bottle']
  if (label.includes('jar')) return WASTE_DATABASE['jar']
  if (label.includes('battery') || label.includes('batteries')) return WASTE_DATABASE['battery']
  if (label.includes('phone') || label.includes('cell') || label.includes('mobile')) return WASTE_DATABASE['cell phone']
  if (label.includes('monitor') || label.includes('screen') || label.includes('display')) return WASTE_DATABASE['monitor']
  if (label.includes('tv') || label.includes('television')) return WASTE_DATABASE['tv']
  if (label.includes('laptop') || label.includes('computer') || label.includes('pc')) return WASTE_DATABASE['laptop']
  if (label.includes('leaf') || label.includes('leaves') || label.includes('grass') || label.includes('plant')) return WASTE_DATABASE['leaf']

  return null
}

// Get all waste categories organized by type
const getWasteCategoriesByType = () => {
  const categories = {
    'Plastic': [],
    'Paper & Cardboard': [],
    'Glass': [],
    'Metal': [],
    'Organic/Compostable': [],
    'Electronics (E-Waste)': [],
    'Textiles & Clothing': [],
    'Construction & Furniture': [],
    'Hazardous Waste': [],
    'Rubber': [],
    'Other': []
  }

  Object.entries(WASTE_DATABASE).forEach(([key, data]) => {
    if (data.category.includes('Plastic')) categories['Plastic'].push(key)
    else if (data.category.includes('Paper') || data.category.includes('Cardboard')) categories['Paper & Cardboard'].push(key)
    else if (data.category.includes('Glass')) categories['Glass'].push(key)
    else if (data.category.includes('Metal')) categories['Metal'].push(key)
    else if (data.category.includes('Organic') || data.category.includes('Compostable')) categories['Organic/Compostable'].push(key)
    else if (data.category.includes('E-Waste') || data.category.includes('Electronic')) categories['Electronics (E-Waste)'].push(key)
    else if (data.category.includes('Textile')) categories['Textiles & Clothing'].push(key)
    else if (data.category.includes('Construction') || data.category.includes('Furniture')) categories['Construction & Furniture'].push(key)
    else if (data.category.includes('Hazardous')) categories['Hazardous Waste'].push(key)
    else if (data.category.includes('Rubber')) categories['Rubber'].push(key)
    else categories['Other'].push(key)
  })

  return categories
}

export default function EcoSnapAI() {
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [detectedObjects, setDetectedObjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [ecoPoints, setEcoPoints] = useState(0)
  const [model, setModel] = useState(null)
  const [error, setError] = useState(null)
  const [showSelector, setShowSelector] = useState(false)
  const [selectedWasteType, setSelectedWasteType] = useState(null)
  const fileInputRef = useRef(null)
  const imageRef = useRef(null)
  const canvasRef = useRef(null)

  // Load COCO-SSD model on component mount
  useEffect(() => {
    const loadModel = async () => {
      try {
        const loadedModel = await cocoSsd.load()
        setModel(loadedModel)
      } catch (err) {
        setError('Failed to load AI model. Please refresh the page.')
        console.error(err)
      }
    }
    loadModel()
  }, [])

  // Detect waste from uploaded image
  const detectWaste = async (imageSrc) => {
    if (!model) {
      setError('AI model is still loading...')
      return
    }

    setLoading(true)
    setError(null)
    setDetectedObjects([])
    setShowSelector(false)

    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = async () => {
        imageRef.current = img

        const predictions = await model.detect(img)

        // If no predictions or low confidence detections
        if (!predictions || predictions.length === 0 || predictions.every(p => p.score < 0.4)) {
          // Show waste selector as fallback instead of error
          setShowSelector(true)
          setLoading(false)
          return
        }

        const detections = predictions
          .filter((p) => p.score > 0.4)
          .map((p) => ({
            class: p.class,
            score: p.score,
            bbox: p.bbox,
          }))

        setDetectedObjects(detections)

        let bestMatch = null
        let bestMatchData = null

        for (let detection of detections) {
          const wasteData = mapDetectionToWaste(detection.class)
          if (wasteData) {
            if (!bestMatch || detection.score > bestMatch.score) {
              bestMatch = detection
              bestMatchData = wasteData
            }
          }
        }

        if (bestMatchData) {
          setResult({
            item: bestMatch.class.toUpperCase(),
            ...bestMatchData,
            confidence: (bestMatch.score * 100).toFixed(1),
          })
          setEcoPoints((prev) => prev + parseInt(bestMatchData.eco))
        } else {
          // No waste classification found, show selector instead
          setShowSelector(true)
        }

        setLoading(false)
      }

      img.src = imageSrc
    } catch (err) {
      setError('Detection failed. Please try again.')
      console.error(err)
      setLoading(false)
    }
  }

  // Handle manual waste type selection
  const handleWasteTypeSelect = (wasteType) => {
    const wasteData = WASTE_DATABASE[wasteType]
    if (wasteData) {
      setResult({
        item: wasteType.toUpperCase(),
        ...wasteData,
        confidence: 'Manual Selection',
      })
      setEcoPoints((prev) => prev + parseInt(wasteData.eco))
      setShowSelector(false)
      setSelectedWasteType(null)
    }
  }

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPreview(event.target.result)
        detectWaste(event.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleReset = () => {
    setPreview(null)
    setResult(null)
    setDetectedObjects([])
    setError(null)
    setShowSelector(false)
    setSelectedWasteType(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <nav className="bg-slate-800/80 backdrop-blur-md shadow-lg sticky top-0 z-40 border-b border-cyan-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">EcoSnap</h1>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 uppercase tracking-widest">Points Earned</p>
            <p className="text-3xl font-bold text-cyan-400">{ecoPoints}</p>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-white mb-4">AI-Powered Waste Detection</h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            Upload an image of waste to instantly identify what it is, learn how to dispose it properly, and earn eco points.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 border border-cyan-500/30">
            <h3 className="text-2xl font-bold mb-6 text-cyan-400">Upload Waste Image</h3>

            <div
              onClick={handleUploadClick}
              className="relative border-2 border-dashed border-cyan-500/50 rounded-2xl overflow-hidden cursor-pointer group h-96 flex items-center justify-center bg-slate-700/50 hover:bg-slate-700/70 transition-all duration-300"
            >
              {preview ? (
                <>
                  <img src={preview} alt="Uploaded" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleReset()
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Change Image
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="text-7xl mb-4 animate-bounce text-cyan-400 font-bold">+</div>
                  <p className="text-lg font-semibold text-slate-200">Click to upload waste image</p>
                  <p className="text-sm text-slate-400 mt-2">or drag and drop</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImage}
              />
            </div>

            <div className="mt-6 bg-gradient-to-r from-blue-900/40 to-cyan-900/40 rounded-2xl p-6 border border-cyan-500/30">
              <h4 className="font-bold text-lg text-cyan-400 mb-2">Sustainability Tip</h4>
              <p className="text-slate-300 leading-relaxed">
                Recycling one aluminum can saves enough energy to power a laptop for 3 hours. Multiply that by millions of cans per year!
              </p>
            </div>
          </div>

          <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 border border-cyan-500/30">
            <h3 className="text-2xl font-bold mb-6 text-cyan-400">AI Detection Results</h3>

            {loading && (
              <div className="flex flex-col items-center justify-center h-96 space-y-6">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-600"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div>
                </div>
                <p className="text-lg text-slate-300 font-semibold">Analyzing your waste item...</p>
                <p className="text-sm text-slate-400">This may take a moment</p>
              </div>
            )}

            {error && !loading && (
              <div className="h-96 flex flex-col items-center justify-center space-y-4">
                <div className="text-6xl font-bold text-red-500">!</div>
                <p className="text-center text-slate-300 text-lg">{error}</p>
                <button
                  onClick={handleReset}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Try Another Image
                </button>
              </div>
            )}

            {showSelector && !loading && !error && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 p-6 rounded-2xl border border-cyan-500/50">
                  <p className="text-sm font-semibold text-cyan-400 uppercase tracking-wide">Manual Selection</p>
                  <h3 className="text-2xl font-bold text-white mt-2">Couldn't auto-detect? No problem!</h3>
                  <p className="text-slate-300 mt-2">Select your waste type from the categories below and we'll guide you through proper disposal.</p>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {Object.entries(getWasteCategoriesByType()).map(([category, items]) => (
                    items.length > 0 && (
                      <div key={category}>
                        <h4 className="text-lg font-bold text-cyan-300 mb-3 px-2">{category}</h4>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          {items.map((wasteType) => (
                            <button
                              key={wasteType}
                              onClick={() => handleWasteTypeSelect(wasteType)}
                              className="bg-slate-700 hover:bg-cyan-600 text-slate-200 hover:text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                            >
                              {wasteType.charAt(0).toUpperCase() + wasteType.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  ))}
                </div>

                <button
                  onClick={handleReset}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Upload Different Image
                </button>
              </div>
            )}

            {!loading && !error && !showSelector && result && (
              <div className="space-y-5">
                <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 p-6 rounded-2xl border border-cyan-500/50">
                  <p className="text-sm font-semibold text-cyan-400 uppercase tracking-wide">Detected Item</p>
                  <h3 className="text-4xl font-bold text-white mt-2">{result.item}</h3>
                  <p className="text-sm text-cyan-300 mt-2">Confidence: {result.confidence}%</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-900/30 p-4 rounded-2xl border border-blue-500/40">
                    <p className="text-xs font-semibold text-blue-300 uppercase">Category</p>
                    <p className="font-bold text-lg text-blue-200 mt-2">{result.category}</p>
                  </div>
                  <div className="bg-purple-900/30 p-4 rounded-2xl border border-purple-500/40">
                    <p className="text-xs font-semibold text-purple-300 uppercase">Recyclable</p>
                    <p className="font-bold text-lg text-purple-200 mt-2">{result.recyclable}</p>
                  </div>
                </div>

                <div className="bg-yellow-900/30 p-5 rounded-2xl border border-yellow-500/50">
                  <p className="text-xs font-semibold text-yellow-300 uppercase mb-2">Correct Bin</p>
                  <p className="text-2xl font-bold text-yellow-200">{result.bin}</p>
                </div>

                <div className="bg-slate-700/50 p-5 rounded-2xl border border-slate-600">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">How to Dispose</p>
                  <p className="text-slate-300 leading-relaxed">{result.instruction}</p>
                </div>

                <div className="bg-gradient-to-r from-cyan-900/50 to-blue-900/50 p-6 rounded-2xl border-2 border-cyan-500/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-cyan-300 font-semibold">Reward Earned</p>
                      <h4 className="text-3xl font-bold text-cyan-400 mt-1">{result.eco}</h4>
                    </div>
                    <div className="text-6xl animate-bounce font-bold text-cyan-400">+</div>
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && !showSelector && !result && (
              <div className="h-96 flex flex-col items-center justify-center text-center text-slate-400">
                <div className="text-6xl mb-4 font-bold text-slate-500">□</div>
                <p className="text-lg">Upload an image to let the AI detect waste and provide disposal guidance.</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800 rounded-2xl shadow-lg p-6 border-l-4 border-cyan-500 hover:shadow-xl hover:shadow-cyan-500/20 transition-all">
            <div className="text-5xl mb-4 font-bold text-cyan-400">•</div>
            <h4 className="text-xl font-bold text-white mb-2">Smart Detection</h4>
            <p className="text-slate-300">Advanced AI uses computer vision to instantly identify waste items with high accuracy.</p>
          </div>

          <div className="bg-slate-800 rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl hover:shadow-blue-500/20 transition-all">
            <div className="text-5xl mb-4 font-bold text-blue-400">#</div>
            <h4 className="text-xl font-bold text-white mb-2">Proper Disposal</h4>
            <p className="text-slate-300">Get specific, actionable instructions for correct waste separation and disposal methods.</p>
          </div>

          <div className="bg-slate-800 rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
            <div className="text-5xl mb-4 font-bold text-purple-400">*</div>
            <h4 className="text-xl font-bold text-white mb-2">Earn Rewards</h4>
            <p className="text-slate-300">Accumulate eco points for every proper disposal and contribute to environmental goals.</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-2xl p-8 shadow-2xl">
          <h3 className="text-3xl font-bold mb-6 text-center">How It Works</h3>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center mb-4 text-2xl font-bold">1</div>
              <h4 className="text-xl font-bold mb-2">Upload Image</h4>
              <p className="text-blue-100">Take or upload a photo of any waste item you want to recycle properly.</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center mb-4 text-2xl font-bold">2</div>
              <h4 className="text-xl font-bold mb-2">AI Analyzes</h4>
              <p className="text-blue-100">Our machine learning model identifies the waste type with computer vision technology.</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center mb-4 text-2xl font-bold">3</div>
              <h4 className="text-xl font-bold mb-2">Get Guidance</h4>
              <p className="text-blue-100">Receive detailed disposal instructions, bin information, and eco points reward.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Make a Difference?</h3>
          <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
            Every proper disposal contributes to a cleaner environment. Start by uploading your first waste image!
          </p>
          <button
            onClick={handleUploadClick}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:shadow-cyan-500/50"
          >
            Upload Waste Now
          </button>
        </div>
      </div>

      <footer className="bg-slate-950 text-slate-400 mt-16 py-12 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="mb-2">EcoSnap - Making Recycling Smarter</p>
          <p className="text-sm mt-4">Every scan makes our planet greener</p>
        </div>
      </footer>
    </div>
  )
}
