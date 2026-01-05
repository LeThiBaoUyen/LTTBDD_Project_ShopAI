import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    this.genAI = new GoogleGenerativeAI(
      'AIzaSyBpbU9O568FqQ0DV0tg4c5Ayq2G8w9PXyo',
    );
    // Thử model gemini-pro (stable version)
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-pro',
    });
  }

  /**
   * Tạo context sản phẩm chi tiết cho AI
   */
  private buildProductContext(products: any[]): string {
    return products
      .slice(0, 50) // Giới hạn 50 sản phẩm để tránh vượt token limit
      .map((p, index) => {
        const inStock = (p.stock || 0) > 0 ? 'Còn hàng' : 'Hết hàng';
        const category = p.category ? ` | Danh mục: ${p.category}` : '';
        return `${index + 1}. ${p.name || 'Sản phẩm'}
   - Giá: ${(p.price || 0).toLocaleString('vi-VN')}₫
   - Mô tả: ${p.description || 'Không có mô tả'}
   - Đánh giá: ${p.rating || 0}/5 ⭐ (${p.reviewCount || 0} đánh giá)
   - Đã bán: ${p.soldCount || 0} sản phẩm
   - Tình trạng: ${inStock} (Kho: ${p.stock || 0})${category}`;
      })
      .join('\n\n');
  }

  /**
   * Tìm sản phẩm phù hợp với query
   */
  private findRelevantProducts(query: string, products: any[]): any[] {
    const queryLower = query.toLowerCase();
    const keywords = queryLower.split(' ').filter((w) => w.length > 2);

    // Tính điểm liên quan cho mỗi sản phẩm
    const scored = products.map((p) => {
      let score = 0;
      const nameLower = (p.name || '').toLowerCase();
      const descLower = (p.description || '').toLowerCase();
      const categoryLower = (p.category || '').toLowerCase();

      // Tìm khớp chính xác
      if (nameLower.includes(queryLower)) score += 10;
      if (descLower.includes(queryLower)) score += 5;
      if (categoryLower.includes(queryLower)) score += 8;

      // Tìm khớp theo từ khóa
      keywords.forEach((keyword) => {
        if (nameLower.includes(keyword)) score += 3;
        if (descLower.includes(keyword)) score += 1;
        if (categoryLower.includes(keyword)) score += 2;
      });

      // Ưu tiên sản phẩm có rating cao và bán chạy
      score += (p.rating || 0) * 0.5;
      score += Math.min((p.soldCount || 0) * 0.01, 5);

      // Ưu tiên sản phẩm còn hàng
      if ((p.stock || 0) > 0) score += 2;

      return { product: p, score };
    });

    // Sắp xếp và lấy top sản phẩm liên quan
    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((s) => s.product);
  }

  async chat(query: string, products: any[]): Promise<string> {
    // Tìm sản phẩm liên quan đến câu hỏi
    const relevantProducts = this.findRelevantProducts(query, products);

    // Sử dụng Gemini API để tạo response thông minh
    try {
      // Kiểm tra query về giá để lọc sản phẩm chính xác
      const queryLower = query.toLowerCase();
      const priceMatch = queryLower.match(/(\d+)k|(\d+)\s*(?:nghìn|ngàn|₫)/);
      let filteredProducts = relevantProducts;

      if (priceMatch) {
        const maxPrice = priceMatch[1]
          ? parseInt(priceMatch[1]) * 1000
          : parseInt(priceMatch[2]) * 1000;

        // Lọc sản phẩm theo giá từ TẤT CẢ sản phẩm
        filteredProducts = products
          .filter((p) => (p.price || 0) <= maxPrice && (p.stock || 0) > 0)
          .sort((a, b) => {
            const scoreA = (a.rating || 0) * 2 + (a.soldCount || 0) * 0.01;
            const scoreB = (b.rating || 0) * 2 + (b.soldCount || 0) * 0.01;
            return scoreB - scoreA;
          })
          .slice(0, 5);
      }

      if (filteredProducts.length === 0) {
        return 'Xin lỗi, tôi không tìm thấy sản phẩm phù hợp với yêu cầu của bạn. Bạn có thể thử tìm kiếm khác không? 😊';
      }

      // Tạo context sản phẩm cho Gemini
      const productContext = this.buildProductContext(filteredProducts);

      const prompt = `Bạn là AI trợ lý mua sắm thông minh cho ShopAI. Hãy trả lời bằng tiếng Việt, thân thiện và hữu ích.

CÂU HỎI CỦA KHÁCH HÀNG:
"${query}"

DANH SÁCH SẢN PHẨM LIÊN QUAN:
${productContext}

NHIỆM VỤ:
1. Hiểu rõ câu hỏi của khách hàng
2. Giới thiệu các sản phẩm phù hợp nhất (2-3 sản phẩm)
3. Với mỗi sản phẩm, nêu:
   - Tên và giá cả
   - Điểm mạnh nổi bật
   - Độ tin cậy (dựa vào rating và số lượng bán)
4. Đưa ra khuyến nghị cuối cùng
5. Sử dụng emoji phù hợp để sinh động hơn

Hãy trả lời ngắn gọn (4-6 câu) nhưng đầy đủ thông tin:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      // Fallback sang rule-based nếu Gemini lỗi
      console.log('Falling back to rule-based response...');
      return this.generateRuleBasedResponse(query, relevantProducts, products);
    }
  }

  /**
   * Tạo response dựa trên rule-based logic (không cần Gemini API)
   */
  private generateRuleBasedResponse(
    query: string,
    relevantProducts: any[],
    allProducts: any[],
  ): string {
    const queryLower = query.toLowerCase();

    // Trích xuất số tiền từ câu hỏi
    const priceMatch = queryLower.match(/(\d+)k|(\d+)\s*(?:nghìn|ngàn|₫)/);
    let maxPrice: number | null = null;
    if (priceMatch) {
      maxPrice = priceMatch[1]
        ? parseInt(priceMatch[1]) * 1000
        : parseInt(priceMatch[2]) * 1000;
    }

    // Nếu có yêu cầu về giá, lọc từ TẤT CẢ sản phẩm theo giá trước
    let filtered = relevantProducts;
    if (maxPrice !== null) {
      // Lọc từ tất cả sản phẩm thay vì chỉ relevantProducts
      filtered = allProducts
        .filter((p) => (p.price || 0) <= maxPrice && (p.stock || 0) > 0)
        .sort((a, b) => {
          // Ưu tiên sản phẩm có rating cao và bán chạy
          const scoreA = (a.rating || 0) * 2 + (a.soldCount || 0) * 0.01;
          const scoreB = (b.rating || 0) * 2 + (b.soldCount || 0) * 0.01;
          return scoreB - scoreA;
        });
    } else if (filtered.length > 0) {
      // Không có yêu cầu giá, dùng relevantProducts
      filtered = filtered.filter((p) => (p.stock || 0) > 0);
    }

    // Nếu không có sản phẩm phù hợp, lấy top bán chạy
    if (filtered.length === 0) {
      filtered = allProducts
        .filter((p) => (p.stock || 0) > 0)
        .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
        .slice(0, 3);
    }

    // Giới hạn 3 sản phẩm
    const top3 = filtered.slice(0, 3);

    if (top3.length === 0) {
      return 'Xin lỗi, hiện tại không có sản phẩm phù hợp với yêu cầu của bạn. Bạn có thể thử tìm kiếm sản phẩm khác không? 😊';
    }

    // Tạo response
    let response = '';

    if (maxPrice) {
      response += `Tôi tìm thấy ${top3.length} sản phẩm dưới ${maxPrice.toLocaleString('vi-VN')}₫:\n\n`;
    } else if (queryLower.includes('gợi ý') || queryLower.includes('tư vấn')) {
      response += `Dạ, tôi xin gợi ý ${top3.length} sản phẩm phù hợp cho bạn:\n\n`;
    } else {
      response += `Dạ, tôi tìm thấy ${top3.length} sản phẩm phù hợp:\n\n`;
    }

    top3.forEach((p, index) => {
      response += `${index + 1}. **${p.name || 'Sản phẩm'}**\n`;
      response += `   💰 Giá: ${(p.price || 0).toLocaleString('vi-VN')}₫\n`;
      response += `   ⭐ Đánh giá: ${p.rating || 0}/5 (${p.reviewCount || 0} đánh giá)\n`;
      response += `   📦 Đã bán: ${p.soldCount || 0} sản phẩm\n`;
      if ((p.stock || 0) > 0) {
        response += `   ✅ Còn hàng: ${p.stock || 0} sản phẩm\n`;
      } else {
        response += `   ❌ Tạm hết hàng\n`;
      }
      response += '\n';
    });

    response +=
      'Bạn muốn xem thêm thông tin chi tiết hoặc tìm sản phẩm khác không? 😊';

    return response;
  }

  async analyzeProduct(productName: string, products: any[]): Promise<string> {
    const product = products.find(
      (p) =>
        (p.name || '').toLowerCase().includes(productName.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(productName.toLowerCase()),
    );

    if (!product) {
      // Tìm sản phẩm tương tự
      const similar = this.findRelevantProducts(productName, products).slice(
        0,
        3,
      );
      if (similar.length > 0) {
        const suggestions = similar.map((p) => p.name).join(', ');
        return `Không tìm thấy sản phẩm "${productName}". 

Có phải bạn đang tìm: ${suggestions}? 

Hãy thử tên chính xác hơn hoặc hỏi tôi về các sản phẩm này! 😊`;
      }
      return `Không tìm thấy sản phẩm "${productName}". Vui lòng thử tên khác hoặc hỏi tôi "có những sản phẩm gì?"`;
    }

    // Tìm sản phẩm cùng loại để so sánh
    const similarProducts = products
      .filter(
        (p) =>
          p.category === product.category &&
          p._id.toString() !== product._id.toString(),
      )
      .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      .slice(0, 3);

    const similarContext =
      similarProducts.length > 0
        ? `\n\nSẢN PHẨM CÙNG LOẠI ĐỂ SO SÁNH:\n${similarProducts.map((p) => `- ${p.name || 'Sản phẩm'}: ${(p.price || 0).toLocaleString('vi-VN')}₫ (${p.rating || 0}/5⭐, bán ${p.soldCount || 0})`).join('\n')}`
        : '';

    const prompt = `Bạn là chuyên gia phân tích sản phẩm cho ShopAI.

SẢN PHẨM CẦN PHÂN TÍCH:
- Tên: ${product.name || 'Sản phẩm'}
- Giá: ${(product.price || 0).toLocaleString('vi-VN')}₫
- Mô tả: ${product.description || 'Không có mô tả'}
- Đánh giá: ${product.rating || 0}/5 ⭐ (${product.reviewCount || 0} đánh giá)
- Độ phổ biến: Đã bán ${product.soldCount || 0} sản phẩm
- Tình trạng kho: ${(product.stock || 0) > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}
- Danh mục: ${product.category || 'Chưa phân loại'}${similarContext}

NHIỆM VỤ:
Phân tích chi tiết sản phẩm này (4-6 câu) bằng tiếng Việt, bao gồm:
1. **Đánh giá tổng quan**: Chất lượng, giá trị so với giá tiền
2. **Ưu điểm nổi bật**: Điểm mạnh của sản phẩm
3. **Độ tin cậy**: Dựa trên số lượng bán và đánh giá
4. **So sánh thị trường**: Nếu có sản phẩm tương tự, so sánh giá và tính năng
5. **Khuyến nghị**: Có nên mua không? Phù hợp với ai?

Hãy viết phân tích chuyên nghiệp nhưng dễ hiểu:`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      return 'Xin lỗi, tôi gặp lỗi khi phân tích sản phẩm. Vui lòng thử lại! 🙏';
    }
  }

  /**
   * Gợi ý sản phẩm dựa trên budget và category
   */
  async recommendProducts(
    budget?: number,
    category?: string,
    products?: any[],
  ): Promise<string> {
    if (!products || products.length === 0) {
      return 'Xin lỗi, hiện tại không có sản phẩm nào trong cửa hàng.';
    }

    let filtered = products.filter((p) => (p.stock || 0) > 0); // Chỉ lấy sản phẩm còn hàng

    if (category) {
      filtered = filtered.filter(
        (p) =>
          (p.category || '').toLowerCase() === (category || '').toLowerCase(),
      );
    }

    if (budget) {
      filtered = filtered.filter((p) => (p.price || 0) <= budget);
    }

    if (filtered.length === 0) {
      return budget
        ? `Không tìm thấy sản phẩm phù hợp với ngân sách ${budget.toLocaleString('vi-VN')}₫${category ? ` trong danh mục ${category}` : ''}. Bạn có thể tăng ngân sách hoặc xem danh mục khác! 😊`
        : `Không có sản phẩm nào trong danh mục ${category}. Hãy thử danh mục khác!`;
    }

    // Sắp xếp theo rating và soldCount
    const recommended = filtered
      .sort((a, b) => {
        const scoreA = (a.rating || 0) * 2 + (a.soldCount || 0) * 0.01;
        const scoreB = (b.rating || 0) * 2 + (b.soldCount || 0) * 0.01;
        return scoreB - scoreA;
      })
      .slice(0, 5);

    const productList = this.buildProductContext(recommended);

    const prompt = `Bạn là AI Shopping Assistant cho ShopAI.

THÔNG TIN TÌM KIẾM:
- Ngân sách: ${budget ? budget.toLocaleString('vi-VN') + '₫' : 'Không giới hạn'}
- Danh mục: ${category || 'Tất cả'}

TOP SẢN PHẨM PHÙ HỢP:
${productList}

NHIỆM VỤ:
Giới thiệu các sản phẩm phù hợp nhất (3-5 câu):
1. Tóm tắt các lựa chọn tốt nhất
2. Giải thích vì sao chúng phù hợp
3. Highlight ưu điểm của từng sản phẩm
4. Gợi ý sản phẩm tốt nhất cho khách

Hãy viết giới thiệu hấp dẫn bằng tiếng Việt:`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      return 'Xin lỗi, tôi gặp lỗi khi tìm sản phẩm. Vui lòng thử lại! 🙏';
    }
  }
}
