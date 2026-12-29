# src/utils/ingredient_standardizer.py
"""
Từ điển chuẩn hóa nguyên liệu tiếng Việt
Module độc lập có thể tái sử dụng
"""
import pandas as pd

# Từ điển chuẩn hóa nguyên liệu đầy đủ
INGREDIENT_MAPPING = {
    # RAU CỦ & GIA VỊ
    'hành lá': ['hành lá', 'hành hoa', 'hành xắt nhỏ', 'hành tươi', 'lá hành'],
    'hành khô': ['hành khô', 'hành củ', 'hành tây', 'hành tím'],
    'tỏi': ['tỏi', 'tỏi khô', 'tỏi tươi', 'tép tỏi'],
    'gừng': ['gừng', 'gừng tươi', 'củ gừng'],
    'sả': ['sả', 'sả cây', 'cây sả', 'sả băm'],
    'ớt': ['ớt', 'ớt tươi', 'ớt quả', 'ớt trái', 'ớt hiểm'],
    'cà chua': ['cà chua', 'cà tua', 'cà chua tươi', 'trái cà chua'],
    'cà rốt': ['cà rốt', 'củ cà rốt', 'carot'],
    'khoai tây': ['khoai tây', 'củ khoai tây'],
    'khoai lang': ['khoai lang', 'củ khoai lang'],
    'bí đỏ': ['bí đỏ', 'bí ngô', 'bí rợ'],
    'bí xanh': ['bí xanh', 'bí đao'],
    'rau muống': ['rau muống', 'muống', 'rau muống tươi'],
    'rau cải': ['rau cải', 'cải xanh', 'cải ngọt', 'cải thìa', 'cải thảo'],
    'rau thơm': ['rau thơm', 'rau húng', 'rau mùi', 'ngò', 'ngò rí', 'rau răm', 'húng quế'],
    'rau mồng tơi': ['rau mồng tơi', 'mồng tơi'],
    'rau ngót': ['rau ngót', 'rau bồ ngót'],
    
    # THỊT
    'thịt heo': ['thịt heo', 'thịt lợn', 'ba rọi', 'ba chỉ', 'thịt ba rọi', 'thịt vai', 'thịt thăn', 'thịt đùi heo'],
    'thịt bò': ['thịt bò', 'bò', 'thịt bò tươi', 'bò xắt', 'thăn bò', 'bò bít tết'],
    'thịt gà': ['thịt gà', 'gà', 'thịt gà ta', 'đùi gà', 'cánh gà', 'ức gà', 'thịt gà xắt'],
    'thịt vịt': ['thịt vịt', 'vịt', 'vịt xiêm'],
    'xương heo': ['xương heo', 'xương lợn', 'xương ống', 'xương sườn'],
    'sườn heo': ['sườn heo', 'sườn lợn', 'sườn non'],
    
    # HẢI SẢN
    'tôm': ['tôm', 'tôm tươi', 'tôm sú', 'tôm thẻ', 'tôm sông', 'tôm biển', 'tôm xắt'],
    'cá': ['cá', 'cá tươi', 'cá biển', 'cá sông'],
    'cá lóc': ['cá lóc', 'cá quả', 'cá tràu'],
    'cá basa': ['cá basa', 'cá ba sa'],
    'cá hồi': ['cá hồi', 'cá hồi tươi', 'cá hồi fillet'],
    'cá thu': ['cá thu', 'cá thu tươi'],
    'cá diêu hồng': ['cá diêu hồng', 'diêu hồng'],
    'mực': ['mực', 'mực tươi', 'mực ống', 'mực nang'],
    'cua': ['cua', 'cua biển', 'cua đồng', 'ghẹ'],
    'nghêu': ['nghêu', 'nghêu tươi', 'nghêu sò'],
    'sò điệp': ['sò điệp', 'sò', 'sò tươi'],
    
    # GIA VỊ & NƯỚC CHẤM
    'nước mắm': ['nước mắm', 'mắm', 'nước mắm ngon'],
    'muối': ['muối', 'muối hạt', 'muối ăn'],
    'đường': ['đường', 'đường trắng', 'đường cát', 'đường phèn'],
    'tiêu': ['tiêu', 'hạt tiêu', 'tiêu đen', 'tiêu xay'],
    'bột ngọt': ['bột ngọt', 'mì chính', 'ajinomoto'],
    'dầu ăn': ['dầu ăn', 'dầu thực vật', 'dầu nành', 'dầu đậu nành'],
    'dầu hào': ['dầu hào', 'dầu hào chay'],
    'dầu điều': ['dầu điều', 'dầu hạt điều'],
    'tương ớt': ['tương ớt', 'ớt tương'],
    'tương cà': ['tương cà', 'tương cà chua'],
    'xì dầu': ['xì dầu', 'nước tương'],
    'giấm': ['giấm', 'giấm gạo', 'giấm táo'],
    
    # NGUYÊN LIỆU KHÁC
    'trứng': ['trứng', 'trứng gà', 'trứng vịt', 'trứng tươi'],
    'đậu phụ': ['đậu phụ', 'tàu hũ', 'đậu hũ', 'tàu phớ'],
    'nấm': ['nấm', 'nấm tươi', 'nấm hương', 'nấm đông cô', 'nấm rơm', 'nấm kim châm'],
    'bún': ['bún', 'bún tươi', 'bún sợi', 'bún rối'],
    'phở': ['phở', 'bánh phở', 'phở tươi', 'phở khô'],
    'mì': ['mì', 'mì tươi', 'mì sợi', 'mì trứng', 'mì ăn liền'],
    'miến': ['miến', 'miến dong', 'bún tàu'],
    'bánh mì': ['bánh mì', 'bánh mì baguette'],
    'gạo': ['gạo', 'gạo tẻ', 'gạo nếp', 'gạo thơm'],
    'nếp': ['nếp', 'gạo nếp'],
    
    # RAU SỐNG ĂN KÈM
    'rau sống': ['rau sống', 'rau ăn kèm', 'rau thơm ăn kèm'],
    'xà lách': ['xà lách', 'rau xà lách', 'salad'],
    'dưa leo': ['dưa leo', 'dưa chuột'],
    'giá đỗ': ['giá đỗ', 'giá', 'giá sống', 'giá trắng'],
    'cà pháo': ['cà pháo', 'cà muối'],
    
    # TRÁI CÂY
    'chanh': ['chanh', 'chanh tươi', 'chanh ta', 'chanh vắt'],
    'bơ': ['bơ', 'trái bơ', 'bơ sáp', 'bơ tươi'],
    'dứa': ['dứa', 'thơm', 'khóm', 'trái dứa'],
    'xoài': ['xoài', 'xoài tươi', 'xoài xanh', 'xoài chín'],
    'cóc': ['cóc', 'trái cóc'],
    'ổi': ['ổi', 'trái ổi'],
    
    # SẢN PHẨM TỪ SỮA & KHÁC
    'sữa đặc': ['sữa đặc', 'sữa đặc có đường', 'sữa ông thọ'],
    'sữa tươi': ['sữa tươi', 'sữa tươi không đường', 'sữa tươi có đường'],
    'nước cốt dừa': ['nước cốt dừa', 'cốt dừa'],
    'cà phê': ['cà phê', 'cà phê đen', 'cà phê sữa'],
    'bột chiên giòn': ['bột chiên giòn', 'bột chiên xù'],
    'bột mì': ['bột mì', 'bột mì đa dụng'],
    'bột năng': ['bột năng', 'bột sắn'],
    'bột nếp': ['bột nếp', 'bột gạo nếp'],
    
    # ĐẬU & HẠT
    'đậu xanh': ['đậu xanh', 'đậu xanh không vỏ'],
    'đậu đen': ['đậu đen', 'đậu đen xanh lòng'],
    'đậu đỏ': ['đậu đỏ', 'đậu đỏ không vỏ'],
    'đậu phộng': ['đậu phộng', 'lạc', 'đậu phụng'],
    'mè': ['mè', 'hạt mè', 'vừng']
}

# Từ điển từ đồng nghĩa cho query
QUERY_SYNONYM_MAP = {
    'thit': 'thịt',
    'ca': 'cá',
    'tom': 'tôm',
    'bun': 'bún',
    'pho': 'phở',
    'nuoc mam': 'nước mắm',
    'rau thom': 'rau thơm',
    'xa lach': 'xà lách',
    'gia do': 'giá đỗ',
    'dua leo': 'dưa leo'
}

class IngredientStandardizer:
    """Class chuẩn hóa nguyên liệu"""
    
    def __init__(self, mapping=None, synonym_map=None):
        self.mapping = mapping or INGREDIENT_MAPPING
        self.synonym_map = synonym_map or QUERY_SYNONYM_MAP
        self._create_reverse_mapping()
    
    def _create_reverse_mapping(self):
        """Tạo mapping ngược để tra cứu nhanh"""
        self.reverse_mapping = {}
        for standard, variants in self.mapping.items():
            for variant in variants:
                self.reverse_mapping[variant] = standard
    
    def standardize_ingredient(self, ingredient: str) -> str:
        """
        Chuẩn hóa một nguyên liệu về dạng chuẩn
        
        Args:
            ingredient: Nguyên liệu cần chuẩn hóa
            
        Returns:
            Nguyên liệu đã được chuẩn hóa
        """
        if not ingredient or pd.isna(ingredient):
            return ""
        
        ingredient_lower = ingredient.lower().strip()
        
        # Tìm trong reverse mapping
        if ingredient_lower in self.reverse_mapping:
            return self.reverse_mapping[ingredient_lower]
        
        # Tìm kiếm gần đúng (fuzzy matching đơn giản)
        for variant, standard in self.reverse_mapping.items():
            if variant in ingredient_lower or ingredient_lower in variant:
                return standard
        
        # Nếu không tìm thấy, trả về nguyên bản (đã làm sạch)
        return ingredient.strip()
    
    def standardize_ingredients_list(self, ingredients: list) -> list:
        """
        Chuẩn hóa một danh sách nguyên liệu
        
        Args:
            ingredients: List các nguyên liệu
            
        Returns:
            List các nguyên liệu đã chuẩn hóa (đã loại bỏ trùng lặp)
        """
        if not ingredients:
            return []
        
        standardized = []
        for ingredient in ingredients:
            if ingredient:  # Chỉ xử lý nếu không rỗng
                std_ingredient = self.standardize_ingredient(ingredient)
                if std_ingredient and std_ingredient not in standardized:
                    standardized.append(std_ingredient)
        
        return standardized
    
    def standardize_ingredients_string(self, ingredients_str: str, separator: str = ",") -> str:
        """
        Chuẩn hóa chuỗi nguyên liệu phân cách bằng separator
        
        Args:
            ingredients_str: Chuỗi nguyên liệu (ví dụ: "thịt heo, hành lá, tỏi")
            separator: Ký tự phân cách (mặc định: dấu phẩy)
            
        Returns:
            Chuỗi nguyên liệu đã được chuẩn hóa
        """
        if not ingredients_str or pd.isna(ingredients_str):
            return ""
        
        # Tách các nguyên liệu
        ingredients = [ing.strip() for ing in str(ingredients_str).split(separator) if ing.strip()]
        
        # Chuẩn hóa từng nguyên liệu
        standardized = self.standardize_ingredients_list(ingredients)
        
        # Ghép lại thành chuỗi
        return separator.join(standardized)
    
    def normalize_query(self, query: str) -> str:
        """
        Chuẩn hóa query của người dùng
        
        Args:
            query: Query tìm kiếm từ người dùng
            
        Returns:
            Query đã được chuẩn hóa
        """
        if not query:
            return ""
        
        query = query.lower().strip()
        
        # Thay thế từ đồng nghĩa
        for wrong, correct in self.synonym_map.items():
            query = query.replace(wrong, correct)
        
        return query
    
    def get_all_standard_ingredients(self) -> list:
        """Lấy danh sách tất cả các nguyên liệu chuẩn"""
        return list(self.mapping.keys())
    
    def get_ingredient_variants(self, standard_ingredient: str) -> list:
        """
        Lấy danh sách các biến thể của một nguyên liệu chuẩn
        
        Args:
            standard_ingredient: Nguyên liệu chuẩn
            
        Returns:
            List các biến thể
        """
        return self.mapping.get(standard_ingredient, [])
    
    def add_custom_mapping(self, standard: str, variants: list):
        """
        Thêm mapping tùy chỉnh
        
        Args:
            standard: Tên chuẩn
            variants: List các biến thể
        """
        self.mapping[standard] = variants
        for variant in variants:
            self.reverse_mapping[variant] = standard

# Tạo instance global để sử dụng
standardizer = IngredientStandardizer()

# Functions tiện ích để import trực tiếp
def standardize_ingredient(ingredient: str) -> str:
    """Chuẩn hóa một nguyên liệu"""
    return standardizer.standardize_ingredient(ingredient)

def standardize_ingredients_string(ingredients_str: str, separator: str = ",") -> str:
    """Chuẩn hóa chuỗi nguyên liệu"""
    return standardizer.standardize_ingredients_string(ingredients_str, separator)

def normalize_query(query: str) -> str:
    """Chuẩn hóa query tìm kiếm"""
    return standardizer.normalize_query(query)