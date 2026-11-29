/**
 * Russian localization for Redactix Editor
 */
export default {
    // General
    chars: 'симв.',
    words: 'слов',

    // Editor
    editor: {
        placeholder: 'Начните вводить текст...',
        captionPlaceholder: 'Добавить подпись...',
        uploading: 'Загрузка...'
    },

    // Modal buttons
    save: 'Сохранить',
    cancel: 'Отмена',
    remove: 'Удалить',
    close: 'Закрыть',
    delete: 'Удалить',

    // Toolbar tooltips
    toolbar: {
        insertImage: 'Вставить изображение',
        insertGallery: 'Вставить фото-галерею',
        insertVideo: 'Вставить видео',
        insertEmbed: 'Вставить embed',
        insertTable: 'Вставить таблицу',
        insertCode: 'Вставить блок кода',
        insertSeparator: 'Вставить разделитель',
        findReplace: 'Найти и заменить (Ctrl+F)',
        fullscreen: 'Полноэкранный режим',
        editHtml: 'Редактировать HTML',
        bold: 'Жирный',
        italic: 'Курсив',
        underline: 'Подчёркнутый',
        strikethrough: 'Зачёркнутый',
        highlight: 'Выделение',
        monospace: 'Моноширинный',
        spoiler: 'Спойлер',
        link: 'Ссылка'
    },

    // Image module
    image: {
        title: 'Вставить изображение',
        editTitle: 'Редактировать изображение',
        url: 'URL изображения',
        alt: 'Alt текст',
        altDescription: 'Alt текст (описание)',
        title_attr: 'Title (подсказка)',
        srcset: 'Srcset (опционально)',
        srcsetPlaceholder: 'small.jpg 320w, large.jpg 800w',
        loading: 'Загрузка',
        loadingDefault: 'По умолчанию',
        loadingLazy: 'lazy (отложенная загрузка)',
        loadingEager: 'eager (немедленная загрузка)',
        caption: 'Подпись',
        captionPlaceholder: 'Поддерживается HTML',
        linkSection: 'Ссылка при клике на изображение',
        linkUrl: 'URL ссылки (опционально)',
        linkUrlPlaceholder: 'https://...',
        relExceptNofollow: 'Rel (кроме nofollow)',
        relPlaceholder: 'sponsored, ugc, ...',
        openNewWindow: 'Открывать в новом окне',
        nofollow: 'nofollow',
        removeImage: 'Удалить изображение',
        uploadReplace: 'Заменить изображение: нажмите для загрузки',
        uploadClick: 'Нажмите для загрузки или перетащите файл',
        uploadFormats: 'JPG, PNG, GIF, WebP, AVIF, HEIC',
        uploading: 'Загрузка...',
        uploadSuccess: 'Загружено успешно',
        chooseFromUploaded: 'Выбрать из загруженных',
        orEnterUrl: 'или введите URL',
        loadingImages: 'Загрузка изображений...',
        noImages: 'Нет загруженных изображений',
        imageSelected: 'Изображение выбрано',
        closeGallery: 'Закрыть галерею',
        deleteConfirm: 'Удалить',
        deleteTooltip: 'Удалить изображение',
        confirmDelete: 'Удалить {filename}?',
        invalidUrl: 'Введите корректный адрес изображения (http, https или относительный путь)',
        invalidLinkUrl: 'Введите корректный адрес ссылки'
    },

    // Gallery module (multiple photos in one <figure> with a shared caption)
    gallery: {
        title: 'Вставить фото-галерею',
        editTitle: 'Редактировать фото-галерею',
        caption: 'Подпись',
        captionPlaceholder: 'Поддерживается HTML',
        empty: 'Пока нет фотографий — добавьте через кнопки ниже',
        addByUrl: '+ Добавить по URL',
        addUpload: '+ Загрузить файлы',
        addFromGallery: '+ Из галереи',
        promptUrl: 'URL изображения:',
        itemUrl: 'URL изображения',
        itemAlt: 'Alt текст',
        itemLink: 'Ссылка (необязательно)',
        openNewWindow: 'Новая вкладка',
        nofollow: 'nofollow',
        removeItem: 'Удалить фото',
        removeGallery: 'Удалить галерею',
        loadingImages: 'Загрузка изображений...',
        noImages: 'Нет загруженных изображений',
        drag: 'Перетащить для сортировки',
        edit: 'Редактировать галерею',
        menuGroup: 'Галерея',
        invalidUrls: 'Добавьте хотя бы одно изображение с корректным адресом',
        uploadFailed: 'Не удалось загрузить {filename}: {error}'
    },

    // Video module (native HTML5 <video>, off by default)
    video: {
        title: 'Вставить видео',
        editTitle: 'Редактировать видео',
        url: 'URL видео',
        aspect: 'Пропорции',
        aspectAuto: 'Натуральные (auto)',
        aspectVertical: '9:16 (вертикальное)',
        caption: 'Подпись',
        captionPlaceholder: 'Поддерживается HTML',
        uploadReplace: 'Заменить видео: нажмите для загрузки',
        uploadClick: 'Нажмите для загрузки или перетащите файл',
        uploadFormats: 'MP4, WebM, OGG, MOV',
        uploading: 'Загрузка...',
        uploadSuccess: 'Загружено успешно',
        chooseFromUploaded: 'Выбрать из загруженных видео',
        orEnterUrl: 'или введите URL',
        loadingVideos: 'Загрузка видео...',
        noVideos: 'Нет загруженных видео',
        videoSelected: 'Видео выбрано',
        closeGallery: 'Закрыть галерею',
        removeVideo: 'Удалить видео',
        edit: 'Редактировать видео',
        menuGroup: 'Видео',
        deleteTooltip: 'Удалить видео',
        confirmDelete: 'Удалить {filename}?',
        invalidUrl: 'Введите корректный адрес видео (http или https)'
    },

    // Link module
    link: {
        title: 'Вставить ссылку',
        editTitle: 'Редактировать ссылку',
        url: 'URL',
        linkText: 'Текст ссылки',
        titleAttr: 'Title (подсказка)',
        openNewWindow: 'Открывать в новом окне',
        nofollow: 'nofollow',
        removeLink: 'Удалить ссылку',
        relExceptNofollow: 'Rel (кроме nofollow)',
        relPlaceholder: 'sponsored, ugc, ...',
        invalidUrl: 'Недопустимый адрес ссылки. Используйте http(s)://, mailto:, tel: или относительный адрес.'
    },

    // Table module
    table: {
        invalidSize: 'Укажите хотя бы 1 строку и 1 столбец',
        title: 'Вставить таблицу',
        rows: 'Строки',
        columns: 'Столбцы',
        firstRowHeader: 'Первая строка — заголовок',
        insertColumnLeft: 'Вставить столбец слева',
        insertColumnRight: 'Вставить столбец справа',
        insertRowAbove: 'Вставить строку выше',
        insertRowBelow: 'Вставить строку ниже',
        makeRegular: 'Сделать обычной (TD)',
        makeHeader: 'Сделать заголовком (TH)',
        makeRowHeader: 'Сделать строку заголовком',
        makeRowRegular: 'Сделать строку обычной',
        cellAttributes: 'Атрибуты ячейки',
        rowAttributes: 'Атрибуты строки',
        deleteColumn: 'Удалить столбец',
        deleteRow: 'Удалить строку',
        deleteTable: 'Удалить таблицу',
        headerPrefix: 'Заголовок'
    },

    // Embed module (YouTube, Spotify, X, Instagram, TikTok, ...)
    embed: {
        title: 'Вставить embed',
        editTitle: 'Редактировать embed',
        removeEmbed: 'Удалить embed',
        tabUrl: 'По ссылке',
        tabCustom: 'Свой HTML',
        urlLabel: 'URL',
        urlHint: 'YouTube, Vimeo, Spotify, X, Instagram, TikTok, Reddit, Bluesky, SoundCloud, Twitch, CodePen, Loom, Maps, …',
        customLabel: 'Embed-код',
        customHint: 'Вставьте <iframe>-код с сайта-источника (например, LinkedIn, Facebook). Сохраняется только тег iframe.',
        captionLabel: 'Подпись',
        captionPlaceholder: 'Необязательно',
        edit: 'Редактировать embed',
        menuGroup: 'Embed',
        invalidUrl: 'Эта ссылка не поддерживается. Используйте ссылку на один из перечисленных сервисов или вкладку «Свой HTML».',
        invalidHtml: 'Вставьте код <iframe>, у которого адрес начинается с https://'
    },

    // Code module
    code: {
        title: 'Вставить блок кода',
        editTitle: 'Редактировать блок кода',
        language: 'Язык программирования',
        languageNone: 'Не указан',
        codePlaceholder: 'Вставьте ваш код здесь...',
        removeCodeBlock: 'Удалить блок кода',
        code: 'Код'
    },

    // Find & Replace module
    findReplace: {
        findPlaceholder: 'Найти...',
        replacePlaceholder: 'Заменить на...',
        replace: 'Заменить',
        replaceAll: 'Все',
        noResults: 'Не найдено',
        ofCount: 'из',
        matchCount: '{current} из {total}',
        previousTooltip: 'Предыдущий (Shift+Enter)',
        nextTooltip: 'Следующий (Enter)',
        closeTooltip: 'Закрыть (Esc)'
    },

    // Block Control module
    blockControl: {
        moveUp: 'Переместить выше',
        moveDown: 'Переместить ниже',
        transformTo: 'Преобразовать в',
        paragraph: 'Параграф',
        heading1: 'Заголовок 1',
        heading2: 'Заголовок 2',
        heading3: 'Заголовок 3',
        quote: 'Цитата',
        callout: 'Выноска',
        calloutStyle: 'Стиль выноски',
        quoteStyle: 'Стиль цитаты',
        noStyle: 'Без стиля',
        warning: 'Предупреждение',
        danger: 'Опасность',
        information: 'Информация',
        success: 'Успех',
        standard: 'Стандартный',
        big: 'Большой',
        listType: 'Тип списка',
        bulleted: 'Маркированный',
        numbered: 'Нумерованный',
        actions: 'Действия',
        insertBlockBelow: 'Вставить блок ниже',
        duplicate: 'Дублировать',
        attributes: 'Атрибуты',
        cellSettings: 'Настройки ячейки',
        rowSettings: 'Настройки строки',
        dragEntireList: 'Перетащить весь список',
        addEmoji: 'Добавить эмодзи',
        changeEmoji: 'Изменить эмодзи',
        removeEmoji: 'Убрать эмодзи',
        emojiOnly: 'Только эмодзи'
    },

    // QuoteCard module
    quoteCard: {
        menuCaption: 'Подпись',
        menuPhoto: 'Фото автора',
        addCaption: 'Добавить подпись',
        removeCaption: 'Убрать подпись',
        addAuthor: 'Добавить автора',
        editAuthor: 'Изменить автора',
        removePhoto: 'Убрать фото',
        removeAll: 'Удалить подпись',
        photoSection: 'Фото автора',
        photoUrl: 'URL фотографии',
        photoAlt: 'Alt текст фото',
        authorSection: 'Автор',
        authorName: 'Имя',
        authorNamePlaceholder: 'например, — Иван Иванов'    },

    // Attributes module
    attributes: {
        title: 'Атрибуты элемента',
        editing: 'Редактирование',
        idAnchor: 'ID (Якорь)',
        idPlaceholder: 'example-anchor',
        linkPrefix: 'Ссылка',
        classes: 'Классы (через пробел)',
        quickSelect: 'Быстрый выбор',
        reservedClass: 'Эти классы здесь использовать нельзя (зарезервированы редактором): {classes}'
    },

    // Slash Commands
    slashCommands: {
        noCommands: 'Команды не найдены',
        heading1: 'Заголовок 1',
        heading1Desc: 'Большой заголовок раздела',
        heading2: 'Заголовок 2',
        heading2Desc: 'Средний заголовок раздела',
        heading3: 'Заголовок 3',
        heading3Desc: 'Малый заголовок раздела',
        quote: 'Цитата',
        quoteDesc: 'Блок цитаты',
        callout: 'Выноска',
        calloutDesc: 'Выделенный информационный блок',
        codeBlock: 'Блок кода',
        codeBlockDesc: 'Код с подсветкой синтаксиса',
        image: 'Изображение',
        imageDesc: 'Вставить изображение',
        gallery: 'Фото-галерея',
        galleryDesc: 'Несколько фото с общей подписью',
        video: 'Видео',
        videoDesc: 'Загрузить или вставить ссылку на MP4 / WebM',
        embed: 'Embed',
        embedDesc: 'Видео, пост, плеер с любого сайта',
        table: 'Таблица',
        tableDesc: 'Вставить таблицу',
        divider: 'Разделитель',
        dividerDesc: 'Горизонтальная линия',
        numberedList: 'Нумерованный список',
        numberedListDesc: 'Список с номерами',
        bulletList: 'Маркированный список',
        bulletListDesc: 'Список с маркерами'
    },

    blockGap: {
        insertBlock: 'Вставить блок'
    },

    // Upload errors
    upload: {
        error: 'Ошибка загрузки',
        connectionError: 'Ошибка соединения',
        serverError: 'Ошибка сервера',
        invalidResponse: 'Некорректный ответ сервера',
        remove: 'Удалить',
        tooLarge: 'Файл слишком большой',
        pending: 'Дождитесь окончания загрузки',
        progress: 'Загрузка… {percent}%',
        loadMore: 'Загрузить ещё'
    },

    // Accessible names (screen readers, voice control)
    a11y: {
        reorderImage: 'Переместить фото {position} (стрелки вверх / вниз)',
        editor: 'Текстовый редактор',
        toolbar: 'Панель инструментов редактора',
        formatting: 'Форматирование текста',
        blockHandle: 'Действия с блоком (Ctrl+/)',
        containerHandle: 'Действия с контейнером',
        blockMenu: 'Меню блока',
        tableMenu: 'Меню таблицы',
        slashMenu: 'Вставить блок',
        findPanel: 'Найти и заменить',
        findField: 'Найти',
        replaceField: 'Заменить на',
        embedSource: 'Источник вставки',
        elementPath: 'Путь до элемента'
    },

    // Counter
    counter: {
        chars: 'симв.',
        words: 'слов'
    }
};
